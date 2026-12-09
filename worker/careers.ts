import {
  careersApi, careersConfigApi, isRecord, isStoredApplication, maxPageCount, maxPageImageBytes,
  maxRequestBytes, maxResumeBytes, pdfDataPrefix, pngDataPrefix, turnstileAction,
} from "../src/services/recruitment-contract.ts";
import { locales } from "../src/config/locales.ts";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  CAREERS_RATE_LIMITER?: { limit(input: { key: string }): Promise<{ success: boolean }> };
  CAREERS_MODE?: string;
  CAREERS_ALLOWED_ORIGIN?: string;
  CAREERS_API_SECRET?: string;
  ATS_WEB_APP_URL?: string;
  ATS_SECRET_FIELD?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

function reply(status: number, body: object) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

function reject(status: number, code: string) {
  return reply(status, { success: false, code });
}

function nonblankText(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function readinessCheck(value: unknown, valid: boolean, reason = "invalid") {
  if (valid) return { status: "PASS" };
  const missing = value == null || (typeof value === "string" && !value.trim());
  return { status: "FAIL", reason: missing ? "missing" : reason };
}

function configuration(env: Env, requestUrl: URL, diagnose: boolean) {
  const mode = nonblankText(env.CAREERS_MODE)?.trim();
  const activeMode = mode === "synthetic" || mode === "live" ? mode : undefined;
  const siteKey = nonblankText(env.TURNSTILE_SITE_KEY)?.trim();
  const apiSecret = nonblankText(env.CAREERS_API_SECRET);
  const turnstileSecret = nonblankText(env.TURNSTILE_SECRET_KEY);
  const field = nonblankText(env.ATS_SECRET_FIELD);
  const authField = field && /^[a-z][a-z0-9_]{0,39}$/i.test(field) &&
    !["application", "file_name", "resume", "page_images", "turnstile_token", "c", "sid"].includes(field.toLowerCase())
    ? field : undefined;
  const limiter = env.CAREERS_RATE_LIMITER;
  const atsUrl = URL.parse(nonblankText(env.ATS_WEB_APP_URL) ?? "");
  const target = atsUrl && atsUrl.origin === "https://script.google.com" && !atsUrl.username && !atsUrl.password &&
    !atsUrl.search && !atsUrl.hash && /^\/macros\/s\/[\w-]+\/exec$/.test(atsUrl.pathname) ? atsUrl : undefined;
  const allowedOrigin = URL.parse(nonblankText(env.CAREERS_ALLOWED_ORIGIN) ?? "");
  const validOrigin = allowedOrigin?.protocol === "https:" && !allowedOrigin.username && !allowedOrigin.password &&
    allowedOrigin.pathname === "/" && !allowedOrigin.search && !allowedOrigin.hash;
  const originMatches = validOrigin && allowedOrigin.origin === requestUrl.origin;

  // Temporary diagnostics for the readiness GET. Log only statuses and fixed reason codes.
  if (diagnose) {
    console.info("careers_config_readiness", {
      CAREERS_MODE: readinessCheck(env.CAREERS_MODE, Boolean(activeMode), mode === "off" ? "disabled" : "invalid"),
      CAREERS_ALLOWED_ORIGIN: readinessCheck(env.CAREERS_ALLOWED_ORIGIN, originMatches, validOrigin ? "origin_mismatch" : "invalid"),
      ATS_WEB_APP_URL: readinessCheck(env.ATS_WEB_APP_URL, Boolean(target)),
      ATS_SECRET_FIELD: readinessCheck(env.ATS_SECRET_FIELD, Boolean(authField)),
      TURNSTILE_SITE_KEY: readinessCheck(env.TURNSTILE_SITE_KEY, Boolean(siteKey)),
      CAREERS_API_SECRET: readinessCheck(env.CAREERS_API_SECRET, Boolean(apiSecret)),
      TURNSTILE_SECRET_KEY: readinessCheck(env.TURNSTILE_SECRET_KEY, Boolean(turnstileSecret)),
      CAREERS_RATE_LIMITER: readinessCheck(limiter, Boolean(limiter)),
    });
  }

  if (!activeMode || !target || !originMatches || !authField || !siteKey || !apiSecret || !turnstileSecret || !limiter) return undefined;
  return {
    target, mode: activeMode, limiter, authField, apiSecret, siteKey, turnstileSecret,
  };
}

class BodyLimitError extends Error {}

async function readJson(stream: ReadableStream<Uint8Array> | null, limit: number) {
  if (!stream) throw new Error("Missing body");
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks: string[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        void reader.cancel().catch(() => {});
        throw new BodyLimitError();
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return JSON.parse(chunks.join("")) as unknown;
  } finally {
    reader.releaseLock();
  }
}

function fileBytes(value: unknown, prefix: string, header: string) {
  if (typeof value !== "string" || !value.startsWith(prefix)) return 0;
  const data = value.slice(prefix.length);
  if (!data.length || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data) ||
      !atob(data.slice(0, 12)).startsWith(header)) return 0;
  return data.length / 4 * 3 - (data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0);
}

const fieldLimits = {
  full_name: 120, email: 254, phone: 16, nationality: 2, country: 2, city: 120,
  preferred_field: 120, job_id: 128, locale: 2, idempotency_key: 36,
};

function validateBody(value: unknown) {
  if (!isRecord(value) || !isRecord(value.application) || typeof value.file_name !== "string" ||
    value.file_name.length > 255 || !/\.pdf$/i.test(value.file_name) || /[\/\\\x00-\x1f\x7f]/.test(value.file_name) ||
    typeof value.turnstile_token !== "string" || !value.turnstile_token || value.turnstile_token.length > 2048 ||
    !Array.isArray(value.page_images) || value.page_images.length < 1 || value.page_images.length > maxPageCount) return;
  const fields = value.application;
  if (fields.consent !== true) return;
  const entries: [string, string][] = [];
  for (const [name, maxLength] of Object.entries(fieldLimits)) {
    const field = fields[name];
    if (typeof field !== "string" || field.length > maxLength || /[\x00-\x1f\x7f]/.test(field)) return;
    entries.push([name, field]);
  }
  const application = { ...Object.fromEntries(entries) as Record<keyof typeof fieldLimits, string>, consent: true };
  if (!application.full_name.trim() || !/^[^\s@]+@[^\s@]+$/.test(application.email) ||
    !/^\+[1-9]\d{6,14}$/.test(application.phone) ||
    !locales.some(locale => locale === application.locale) ||
    !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(application.idempotency_key) ||
    ![application.nationality, application.country].every(code => !code || /^[A-Z]{2}$/.test(code))) return;
  const originalBytes = fileBytes(value.resume, pdfDataPrefix, "%PDF-");
  const images = value.page_images.map((image: unknown) => fileBytes(image, pngDataPrefix, "\x89PNG\r\n\x1a\n"));
  if (!originalBytes || images.some(size => !size)) return;
  if (originalBytes > maxResumeBytes || images.reduce((total, size) => total + size, 0) > maxPageImageBytes) {
    throw new BodyLimitError();
  }
  return {
    application, file_name: value.file_name, resume: value.resume,
    page_images: value.page_images, turnstile_token: value.turnstile_token,
  };
}

async function forward(target: URL, body: string) {
  const signal = AbortSignal.timeout(55_000);
  const response = await fetch(target, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body, redirect: "manual", signal,
  });
  if (response.status !== 302 && response.status !== 303) return response;
  const location = URL.parse(response.headers.get("Location") ?? "");
  if (!location || location.origin !== "https://script.googleusercontent.com" ||
      location.username || location.password || location.pathname !== "/macros/echo") throw new Error("Unexpected ATS redirect");
  await response.body?.cancel();
  return fetch(location, { redirect: "error", signal });
}

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/careers/")) return env.ASSETS.fetch(request);
    if (url.pathname !== careersApi && url.pathname !== careersConfigApi) return reject(404, "not_found");
    const apply = url.pathname === careersApi;
    if (request.method !== (apply ? "POST" : "GET")) return reject(405, "method_not_allowed");
    const mode = typeof env.CAREERS_MODE === "string" ? env.CAREERS_MODE.trim() : env.CAREERS_MODE;
    const config = configuration(env, url, !apply);
    if (mode == null || mode === "" || mode === "off") return reject(503, "closed");
    if (!config) return reject(503, "not_configured");
    if (!apply) return reply(200, { siteKey: config.siteKey, mode: config.mode });
    if (request.headers.get("Origin") !== url.origin) return reject(403, "origin");
    if (request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
      return reject(415, "content_type");
    }
    if (Number(request.headers.get("Content-Length")) > maxRequestBytes) return reject(413, "too_large");
    const ip = request.headers.get("CF-Connecting-IP");
    if (!ip) return reject(403, "client_address");
    try {
      if (!(await config.limiter.limit({ key: ip })).success) return reject(429, "rate_limit");
    } catch { return reject(503, "unavailable"); }

    let submission;
    try {
      submission = validateBody(await readJson(request.body, maxRequestBytes));
    } catch (error) {
      return error instanceof BodyLimitError ? reject(413, "too_large") : reject(400, "invalid_request");
    }
    if (!submission) return reject(422, "invalid_application");
    if (config.mode === "synthetic" && !submission.application.email.toLowerCase().endsWith("@example.test")) {
      return reject(422, "synthetic_only");
    }
    const { turnstile_token, ...application } = submission;
    try {
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: new URLSearchParams({ secret: config.turnstileSecret, response: turnstile_token, remoteip: ip }),
        redirect: "error", signal: AbortSignal.timeout(8_000),
      });
      if (!verification.ok) return reject(503, "verification_unavailable");
      const verified = await readJson(verification.body, 32_768);
      if (!isRecord(verified) || verified.success !== true ||
        verified.hostname !== url.hostname || verified.action !== turnstileAction) return reject(403, "verification");
    } catch { return reject(503, "verification_unavailable"); }

    try {
      const upstream = await forward(config.target, JSON.stringify({
        ...application, [config.authField]: config.apiSecret,
      }));
      if (!upstream.ok) {
        await upstream.body?.cancel();
        const status = [400, 401, 409, 413, 422, 429, 503].includes(upstream.status) ? upstream.status : 502;
        return reject(status, "ats_rejected");
      }
      const response = await readJson(upstream.body, 65_536);
      if (isStoredApplication(response)) {
        return reply(200, { success: true, application_id: response.application_id, status: "RECEIVED" });
      }
      return isRecord(response) && response.success === false ? reject(422, "ats_rejected") : reject(502, "invalid_ats_response");
    } catch { return reject(502, "ats_unavailable"); }
  },
};
