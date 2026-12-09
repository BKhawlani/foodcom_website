import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import careers from "./careers.ts";
import { careersApi, careersConfigApi, pdfDataPrefix, pngDataPrefix } from "../src/services/recruitment-contract.ts";

const origin = "https://careers-test.example.test";
const ats = "https://script.google.com/macros/s/test-deployment/exec";
const siteverify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const redirected = "https://script.googleusercontent.com/macros/echo?key=test";
const env = {
  ASSETS: { fetch: async () => new Response("Astro asset") },
  CAREERS_RATE_LIMITER: { limit: async () => ({ success: true }) },
  CAREERS_MODE: "synthetic", CAREERS_ALLOWED_ORIGIN: origin, ATS_WEB_APP_URL: ats,
  ATS_SECRET_FIELD: "api_secret", CAREERS_API_SECRET: "fixture-ats", TURNSTILE_SECRET_KEY: "fixture-turnstile",
  TURNSTILE_SITE_KEY: "fixture-public",
};

test("Wrangler deploys the Careers Worker alongside the Astro assets", () => {
  const configUrl = new URL("../wrangler.jsonc", import.meta.url);
  const config = JSON.parse(readFileSync(configUrl, "utf8")) as {
    main: string;
    keep_vars: boolean;
    assets: { directory: string; binding: string; run_worker_first: string[] };
  };
  assert.equal(config.main, "worker/careers.ts");
  assert.ok(existsSync(new URL(config.main, configUrl)));
  assert.equal(config.keep_vars, true);
  assert.deepEqual(config.assets, {
    directory: "./dist",
    binding: "ASSETS",
    run_worker_first: ["/api/careers/*"],
  });
});

function request(changes: Record<string, unknown> = {}, headers: Record<string, string> = {}) {
  return new Request(origin + careersApi, { method: "POST", headers: {
    Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.9", ...headers,
  }, body: JSON.stringify({
    application: {
      full_name: "Synthetic Applicant", email: "qa@example.test", phone: "+966555010001", nationality: "",
      country: "", city: "", preferred_field: "", job_id: "", locale: "ar", consent: true,
      idempotency_key: "df58084a-d879-4cf0-835a-8e115b72df90",
    },
    file_name: "synthetic.pdf", resume: pdfDataPrefix + btoa("%PDF-1.7\nsynthetic"),
    page_images: [pngDataPrefix + btoa("\x89PNG\r\n\x1a\nsynthetic")],
    turnstile_token: "fixture-token", ...changes,
  }) });
}

test("static fallback and intake configuration fail closed", async () => {
  const asset = await careers.fetch(new Request(origin + "/ar/"), env);
  assert.equal(await asset.text(), "Astro asset");
  const config = new Request(origin + careersConfigApi);
  const closed = await careers.fetch(config, { ...env, CAREERS_MODE: "off" });
  assert.equal(closed.status, 503);
  const unavailable = await careers.fetch(config, { ...env, TURNSTILE_SECRET_KEY: "" });
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { success: false, code: "not_configured" });
  const applyClosed = await careers.fetch(request(), { ...env, CAREERS_MODE: "off" });
  assert.equal(applyClosed.status, 503);
  assert.deepEqual(await applyClosed.json(), { success: false, code: "closed" });
  const available = await careers.fetch(config, env);
  assert.equal(available.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await available.json(), { siteKey: "fixture-public", mode: "synthetic" });
  assert.equal((await careers.fetch(config, { ...env, CAREERS_ALLOWED_ORIGIN: origin + "/" })).status, 200);
  const wrongOrigin = await careers.fetch(config, { ...env, CAREERS_ALLOWED_ORIGIN: "https://foodcom.sa" });
  assert.equal(wrongOrigin.status, 503);
  assert.deepEqual(await wrongOrigin.json(), { success: false, code: "not_configured" });
});

test("rejects cross-origin, rate-limited, oversized, wrong-format and non-synthetic applications before forwarding", async () => {
  assert.equal((await careers.fetch(request({}, { Origin: "https://other.example.test" }), env)).status, 403);
  assert.equal((await careers.fetch(request(), { ...env, CAREERS_RATE_LIMITER: { limit: async () => ({ success: false }) } })).status, 429);
  assert.equal((await careers.fetch(request({}, { "Content-Length": "21000000" }), env)).status, 413);
  assert.equal((await careers.fetch(request({ file_name: "fake.docx" }), env)).status, 422);
  assert.equal((await careers.fetch(request({ page_images: Array(6).fill(pngDataPrefix + btoa("\x89PNG\r\n\x1a\n")) }), env)).status, 422);
  assert.equal((await careers.fetch(request({ resume: pdfDataPrefix + btoa("not a PDF") }), env)).status, 422);
  const validPayload = await request().json() as { application: Record<string, unknown> };
  assert.equal((await careers.fetch(request({ application: { ...validPayload.application, email: "someone@example.com" } }), env)).status, 422);
});

test("checks Turnstile hostname and action before forwarding, and only confirms durable ATS receipts", async (t) => {
  let verified = false;
  let upstreamStatus = 302;
  let validReceipt = true;
  let forwarded: string | undefined;
  let fetches: string[] = [];
  t.mock.method(globalThis, "fetch", async (target: URL | string, init?: RequestInit) => {
    const url = target.toString();
    fetches.push(url);
    if (url === siteverify) {
      assert.equal(new URLSearchParams(String(init?.body)).get("secret"), "fixture-turnstile");
      return Response.json({ success: true, hostname: "careers-test.example.test", action: verified ? "careers_apply" : "other_action" });
    }
    if (url === ats) {
      forwarded = String(init?.body);
      assert.equal(init?.method, "POST");
      assert.equal(init?.redirect, "manual");
      return new Response(null, { status: upstreamStatus, headers: { Location: redirected } });
    }
    assert.equal(url, redirected);
    assert.equal(init?.body, undefined);
    assert.equal(init?.redirect, "error");
    return Response.json(validReceipt
      ? { success: true, application_id: "FC-QA-01", status: "RECEIVED", internal: "never sent to the browser" }
      : { success: true, application_id: "not confirmed", status: "QUEUED" });
  });
  assert.equal((await careers.fetch(request(), env)).status, 403);
  assert.deepEqual(fetches, [siteverify]);
  verified = true;
  fetches = [];
  const confirmed = await careers.fetch(request(), env);
  assert.equal(confirmed.status, 200);
  assert.deepEqual(await confirmed.json(), { success: true, application_id: "FC-QA-01", status: "RECEIVED" });
  assert.deepEqual(fetches, [siteverify, ats, redirected]);
  const first = forwarded!;
  assert.equal((JSON.parse(first) as { api_secret: string }).api_secret, "fixture-ats");
  assert.ok(!first.includes("fixture-token"));
  await careers.fetch(request({ turnstile_token: "fresh-token" }), env);
  assert.equal(forwarded, first);
  validReceipt = false;
  assert.equal((await careers.fetch(request(), env)).status, 502);
  for (const status of [400,401,409,413,422,429,502,503]) {
    upstreamStatus = status;
    assert.equal((await careers.fetch(request(), env)).status, status);
  }
});
