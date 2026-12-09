import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { createApp, maxRenderRequestBytes } from "./index.mjs";

const httpFetch = globalThis.fetch;
const ats = "https://script.google.com/macros/s/test-deployment/exec";
const redirected = "https://script.googleusercontent.com/macros/echo?key=fixture";
const configPath = "/api/careers/config";
const applyPath = "/api/careers/apply";

async function listen(t, env = {}) {
  const server = createApp(env).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}

test("serves the static build, locale metadata, redirects, health and Careers routes", async t => {
  const origin = await listen(t);
  const get = (path, options) => httpFetch(origin + path, options);
  assert.deepEqual(await (await get("/health")).json(), { ok: true });
  const root = await get("/", { redirect: "manual" });
  assert.equal(root.status, 301);
  assert.equal(root.headers.get("location"), "/ar/");
  for (const [locale, direction] of [["ar", "rtl"], ["en", "ltr"], ["tr", "ltr"], ["id", "ltr"]]) {
    const page = await get(`/${locale}/careers/`);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get("x-content-type-options"), "nosniff");
    const html = await page.text();
    assert.match(html, new RegExp(`<html lang="${locale}" dir="${direction}"`));
    assert.ok(html.includes(`https://foodcom.sa/${locale}/careers/`));
  }
  const pdf = await get("/_careers/pdfjs/pdf.worker.mjs");
  assert.match(pdf.headers.get("content-type"), /javascript/);
  await pdf.body.cancel();
  assert.equal((await get("/server/index.mjs")).status, 404);
  assert.equal((await get("/_redirects")).status, 404);
  const config = await get(configPath);
  assert.equal(config.status, 503);
  assert.deepEqual(await config.json(), { success: false, code: "closed" });
  assert.equal((await get(applyPath)).status, 405);
});

test("verifies Turnstile, preserves ATS payload and idempotency, and rate-limits before parsing", async t => {
  const host = "careers.example.test";
  const origin = `https://${host}`;
  const local = await listen(t, {
    RENDER: "true", NODE_ENV: "production", CAREERS_MODE: "synthetic", CAREERS_ALLOWED_ORIGIN: origin,
    ATS_WEB_APP_URL: ats, ATS_SECRET_FIELD: "api_secret", CAREERS_API_SECRET: "private-ats-fixture",
    TURNSTILE_SITE_KEY: "public-fixture", TURNSTILE_SECRET_KEY: "private-turnstile-fixture",
  });
  const payload = {
    application: {
      full_name: "Synthetic Applicant", email: "qa@example.test", phone: "+966555010001", nationality: "",
      country: "", city: "", preferred_field: "", job_id: "", locale: "ar", consent: true,
      idempotency_key: "df58084a-d879-4cf0-835a-8e115b72df90",
    },
    file_name: "synthetic.pdf", resume: "data:application/pdf;base64," + btoa("%PDF-1.7\nsynthetic"),
    page_images: ["data:image/png;base64," + btoa("\x89PNG\r\n\x1a\nsynthetic")],
  };
  let forwarded = 0;
  const logs = [];
  t.mock.method(console, "info", line => { logs.push(JSON.parse(line)); });
  t.mock.method(globalThis, "fetch", async (target, init) => {
    if (String(target).includes("/siteverify")) {
      assert.equal(init.body.get("secret"), "private-turnstile-fixture");
      assert.equal(init.body.get("remoteip"), "192.0.2.1");
      return Response.json({ success: true, hostname: host, action: "careers_apply" });
    }
    if (String(target) === ats) {
      assert.equal(init.method, "POST");
      assert.deepEqual(JSON.parse(init.body), {
        action: "submit_application", api_secret: "private-ats-fixture", ...payload,
      });
      forwarded++;
      return new Response(null, { status: 302, headers: { Location: redirected } });
    }
    assert.equal(String(target), redirected);
    assert.equal(init.body, undefined);
    return Response.json({ success: true, application_id: "FC-TEST", status: "RECEIVED" });
  });

  // Use node:http because Fetch intentionally retains the real TCP destination's Host.
  const { request } = await import("node:http");
  const call = (path, body, leadingIp = "198.51.100.1") => new Promise((resolve, reject) => {
    const client = request(local + path, { method: body === undefined ? "GET" : "POST", headers: {
      host, origin, "content-type": "application/json", "x-forwarded-for": `${leadingIp}, 192.0.2.1`,
      "x-forwarded-host": "spoof.example.test", "cf-connecting-ip": "203.0.113.1",
    } }, async response => {
      try {
        const chunks = [];
        for await (const chunk of response) chunks.push(chunk);
        resolve({ status: response.statusCode, json: JSON.parse(Buffer.concat(chunks).toString()) });
      } catch (error) { reject(error); }
    });
    client.on("error", reject);
    client.end(body);
  });
  assert.deepEqual(await call(configPath), { status: 200, json: { siteKey: "public-fixture", mode: "synthetic" } });
  for (const token of ["turnstile-fixture-one", "turnstile-fixture-two"]) {
    const receipt = await call(applyPath, JSON.stringify({
      ...payload, turnstile_token: token, action: "client-action", api_secret: "client-secret",
    }));
    assert.deepEqual(receipt, { status: 200, json: { success: true, application_id: "FC-TEST", status: "RECEIVED" } });
  }
  assert.equal(forwarded, 2);
  for (let attempt = 0; attempt < 3; attempt++) assert.equal((await call(applyPath, "{")).status, 400);
  assert.deepEqual(await call(applyPath, "{", "198.51.100.2"), { status: 429, json: { success: false, code: "rate_limit" } });
  assert.ok(logs.some(entry => entry.event === "careers_submission_diagnostics" && entry.stages.rate_limiter.status === "FAIL"));
  assert.doesNotMatch(JSON.stringify(logs), /private-.*fixture|example\.test|192\.0\.2\.1|synthetic\.pdf|turnstile-fixture-one|FC-TEST|base64/);
});

test("accepts up to 22 MiB of JSON and rejects larger declared and streamed bodies", async t => {
  const env = {
    CAREERS_MODE: "synthetic", ATS_WEB_APP_URL: ats, ATS_SECRET_FIELD: "api_secret",
    CAREERS_API_SECRET: "private-ats-fixture", TURNSTILE_SITE_KEY: "public-fixture", TURNSTILE_SECRET_KEY: "private-turnstile-fixture",
  };
  const origin = await listen(t, env);
  env.CAREERS_ALLOWED_ORIGIN = origin;
  t.mock.method(console, "info", () => {});
  const headers = { "Content-Type": "application/json", Origin: origin };
  const post = (body, extra) => httpFetch(origin + applyPath, { method: "POST", headers, body, ...extra });
  const body = "{}".padEnd(maxRenderRequestBytes, " ");
  // Valid JSON reaches application validation, which rejects the empty application.
  const allowed = await post(body);
  assert.equal(allowed.status, 422);
  const declared = await post(body + " ");
  assert.equal(declared.status, 413);
  async function* chunks() {
    yield "{}";
    const chunk = " ".repeat(1024 * 1024);
    for (let index = 0; index < 22; index++) yield chunk;
  }
  const streamed = await post(chunks(), { duplex: "half" });
  assert.equal(streamed.status, 413);
  assert.deepEqual(await streamed.json(), { success: false, code: "too_large" });
});
