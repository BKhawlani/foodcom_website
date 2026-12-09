import {
  careersApi, careersConfigApi, isRecord, isStoredApplication, maxPageCount, maxPageImageBytes,
  maxRequestBytes, maxResumeBytes, pdfDataPrefix, pngDataPrefix, turnstileAction,
} from "../src/services/recruitment-contract.ts";
import { locales } from "../src/config/locales.ts";

export interface CareersEnv {
  CAREERS_MODE?: string;
  CAREERS_ALLOWED_ORIGIN?: string;
  CAREERS_API_SECRET?: string;
  ATS_WEB_APP_URL?: string;
  ATS_SECRET_FIELD?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface Platform {
  clientAddress?: string | undefined;
  limit?: ((address: string) => Promise<boolean>) | undefined;
  requestLimit?: number;
  allowLocalHttp?: boolean;
  writeLog?: (entry: object) => void;
}

type CareersRequest = Pick<Request, "url" | "method" | "headers" | "body">;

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

function configuration(env: CareersEnv, requestUrl: URL, platform: Platform, diagnose: true | ((reason: string) => void)) {
  const mode = nonblankText(env.CAREERS_MODE)?.trim();
  const activeMode = mode === "synthetic" || mode === "live" ? mode : undefined;
  const siteKey = nonblankText(env.TURNSTILE_SITE_KEY)?.trim();
  const apiSecret = nonblankText(env.CAREERS_API_SECRET);
  const turnstileSecret = nonblankText(env.TURNSTILE_SECRET_KEY);
  const field = nonblankText(env.ATS_SECRET_FIELD);
  const authField = field && /^[a-z][a-z0-9_]{0,39}$/i.test(field) &&
    !["action", "application", "file_name", "resume", "page_images", "turnstile_token", "c", "sid"].includes(field.toLowerCase())
    ? field : undefined;
  const limiter = platform.limit;
  const atsUrl = URL.parse(nonblankText(env.ATS_WEB_APP_URL) ?? "");
  const target = atsUrl && atsUrl.origin === "https://script.google.com" && !atsUrl.username && !atsUrl.password &&
    !atsUrl.search && !atsUrl.hash && /^\/macros\/s\/[\w-]+\/exec$/.test(atsUrl.pathname) ? atsUrl : undefined;
  const allowedOrigin = URL.parse(nonblankText(env.CAREERS_ALLOWED_ORIGIN) ?? "");
  const localSynthetic = platform.allowLocalHttp && mode === "synthetic" && allowedOrigin?.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(allowedOrigin.hostname);
  const validOrigin = allowedOrigin && (allowedOrigin.protocol === "https:" || localSynthetic) && !allowedOrigin.username && !allowedOrigin.password &&
    allowedOrigin.pathname === "/" && !allowedOrigin.search && !allowedOrigin.hash;
  const originMatches = Boolean(validOrigin && allowedOrigin.origin === requestUrl.origin);

  // Temporary diagnostics report only check names and fixed reason codes.
  const configured = activeMode && target && originMatches && authField && siteKey && apiSecret && turnstileSecret && limiter;
  if (diagnose === true || !configured) {
    const checks = {
      CAREERS_MODE: readinessCheck(env.CAREERS_MODE, Boolean(activeMode), mode === "off" ? "disabled" : "invalid"),
      CAREERS_ALLOWED_ORIGIN: readinessCheck(env.CAREERS_ALLOWED_ORIGIN, originMatches, validOrigin ? "origin_mismatch" : "invalid"),
      ATS_WEB_APP_URL: readinessCheck(env.ATS_WEB_APP_URL, Boolean(target)),
      ATS_SECRET_FIELD: readinessCheck(env.ATS_SECRET_FIELD, Boolean(authField)),
      TURNSTILE_SITE_KEY: readinessCheck(env.TURNSTILE_SITE_KEY, Boolean(siteKey)),
      CAREERS_API_SECRET: readinessCheck(env.CAREERS_API_SECRET, Boolean(apiSecret)),
      TURNSTILE_SECRET_KEY: readinessCheck(env.TURNSTILE_SECRET_KEY, Boolean(turnstileSecret)),
      CAREERS_RATE_LIMITER: readinessCheck(limiter, Boolean(limiter)),
    };
    if (diagnose === true) {
      if (platform.writeLog) platform.writeLog({ event: "careers_config_readiness", checks });
      else console.info("careers_config_readiness", checks);
    }
    else {
      const failed = Object.entries(checks).find(([, check]) => check.status === "FAIL");
      if (failed) diagnose(`${failed[0]}:${failed[1].reason}`);
    }
  }

  if (!configured) return undefined;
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

const submissionStages = [
  "configuration_readiness", "rate_limiter", "request_body_parsing", "application_validation",
  "pdf_image_validation", "turnstile_request", "turnstile_result", "google_apps_script_request",
  "upstream_http_status", "redirect_handling", "upstream_response_validation", "caught_exceptions", "final_response",
] as const;
type Stage = typeof submissionStages[number];
type StageStatus = "PASS" | "FAIL" | "SKIPPED";
type Mark = (stage: Stage, status: StageStatus, reason: string, detail?: number | AtsResponseDiagnostics) => void;

const safeAtsErrorCodes = new Set([
  "unauthorized", "forbidden", "authentication_failed", "invalid_secret", "missing_secret", "invalid_api_secret", "missing_api_secret",
  "missing_action", "invalid_action", "unknown_action", "unsupported_action",
  "invalid_request", "invalid_json", "invalid_payload", "invalid_application", "missing_required_fields",
  "invalid_file_name", "invalid_resume", "missing_resume", "invalid_pdf", "invalid_page_images", "missing_page_images",
  "duplicate", "duplicate_application", "idempotency_conflict", "storage_failed", "internal_error", "server_error",
]);

function atsResponseDiagnostics(value: unknown, validJson: boolean) {
  const body = isRecord(value) ? value : undefined;
  const error = body?.error;
  const declaredCode = body?.code ?? body?.error_code ?? (isRecord(error) ? error.code : error);
  const code = typeof declaredCode === "string" ? declaredCode.trim().toLowerCase() : undefined;
  return {
    validJson,
    success: typeof body?.success === "boolean" ? body.success : null,
    errorCode: code && safeAtsErrorCodes.has(code) ? code : declaredCode == null ? null : "unrecognized",
    applicationIdPresent: body !== undefined && Object.hasOwn(body, "application_id"),
    statusIsReceived: body?.status === "RECEIVED",
    duplicate: typeof body?.duplicate === "boolean" ? body.duplicate : null,
  };
}
type AtsResponseDiagnostics = ReturnType<typeof atsResponseDiagnostics>;

function validateBody(value: unknown, mark: Mark) {
  if (!isRecord(value) || !isRecord(value.application) ||
    typeof value.turnstile_token !== "string" || !value.turnstile_token || value.turnstile_token.length > 2048) {
    mark("application_validation", "FAIL", "invalid_envelope");
    return;
  }
  const fields = value.application;
  if (fields.consent !== true) {
    mark("application_validation", "FAIL", "consent_required");
    return;
  }
  const entries: [string, string][] = [];
  for (const [name, maxLength] of Object.entries(fieldLimits)) {
    const field = fields[name];
    if (typeof field !== "string" || field.length > maxLength || /[\x00-\x1f\x7f]/.test(field)) {
      mark("application_validation", "FAIL", "invalid_field_shape");
      return;
    }
    entries.push([name, field]);
  }
  const application = { ...Object.fromEntries(entries) as Record<keyof typeof fieldLimits, string>, consent: true };
  if (!application.full_name.trim() || !/^[^\s@]+@[^\s@]+$/.test(application.email) ||
    !/^\+[1-9]\d{6,14}$/.test(application.phone) ||
    !locales.some(locale => locale === application.locale) ||
    !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(application.idempotency_key) ||
    ![application.nationality, application.country].every(code => !code || /^[A-Z]{2}$/.test(code))) {
    mark("application_validation", "FAIL", "invalid_field_values");
    return;
  }
  mark("application_validation", "PASS", "fields_valid");
  if (typeof value.file_name !== "string" || value.file_name.length > 255 ||
    !/\.pdf$/i.test(value.file_name) || /[\/\\\x00-\x1f\x7f]/.test(value.file_name)) {
    mark("pdf_image_validation", "FAIL", "invalid_pdf_filename");
    return;
  }
  if (!Array.isArray(value.page_images) || value.page_images.length < 1 || value.page_images.length > maxPageCount) {
    mark("pdf_image_validation", "FAIL", "invalid_image_count");
    return;
  }
  const originalBytes = fileBytes(value.resume, pdfDataPrefix, "%PDF-");
  const images = value.page_images.map((image: unknown) => fileBytes(image, pngDataPrefix, "\x89PNG\r\n\x1a\n"));
  if (!originalBytes || images.some(size => !size)) {
    mark("pdf_image_validation", "FAIL", originalBytes ? "invalid_png_data" : "invalid_pdf_data");
    return;
  }
  if (originalBytes > maxResumeBytes || images.reduce((total, size) => total + size, 0) > maxPageImageBytes) {
    mark("pdf_image_validation", "FAIL", originalBytes > maxResumeBytes ? "pdf_size_limit" : "image_size_limit");
    throw new BodyLimitError();
  }
  mark("pdf_image_validation", "PASS", "attachment_checks_passed");
  return {
    application, file_name: value.file_name, resume: value.resume,
    page_images: value.page_images, turnstile_token: value.turnstile_token,
  };
}

async function forward(target: URL, body: string, mark: Mark) {
  const signal = AbortSignal.timeout(55_000);
  mark("google_apps_script_request", "PASS", "post_initiated");
  let response: Response;
  try {
    response = await fetch(target, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body, redirect: "manual", signal,
    });
  } catch (error) {
    mark("upstream_http_status", "FAIL", "no_ats_response");
    throw error;
  }
  if (response.status !== 302 && response.status !== 303) {
    if (response.status >= 300 && response.status < 400) {
      mark("redirect_handling", "FAIL", "unsupported_redirect_status");
    } else {
      mark("redirect_handling", "SKIPPED", "no_redirect");
    }
    return response;
  }
  mark("upstream_http_status", "PASS", "initial_redirect", response.status);
  const location = URL.parse(response.headers.get("Location") ?? "");
  if (!location || location.origin !== "https://script.googleusercontent.com" ||
      location.username || location.password || location.pathname !== "/macros/echo") {
    mark("redirect_handling", "FAIL", "redirect_target_rejected");
    throw new Error("Unexpected ATS redirect");
  }
  try {
    await response.body?.cancel();
    const redirected = await fetch(location, { redirect: "error", signal });
    mark("redirect_handling", "PASS", "approved_redirect_followed");
    return redirected;
  } catch (error) {
    mark("redirect_handling", "FAIL", "redirect_request_failed");
    throw error;
  }
}

function intakeClosed(env: CareersEnv) {
  const mode = typeof env.CAREERS_MODE === "string" ? env.CAREERS_MODE.trim() : env.CAREERS_MODE;
  return mode == null || mode === "" || mode === "off";
}

async function submitApplication(request: CareersRequest, env: CareersEnv, url: URL, platform: Platform, mark: Mark) {
  const fail = (status: number, code: string) => {
    mark("final_response", "FAIL", code, status);
    return reject(status, code);
  };
  if (intakeClosed(env)) {
    mark("configuration_readiness", "FAIL", "intake_closed");
    return fail(503, "closed");
  }
  let configurationFailure = "worker_not_configured";
  const config = configuration(env, url, platform, reason => { configurationFailure = reason; });
  if (!config) {
    mark("configuration_readiness", "FAIL", configurationFailure);
    return fail(503, "not_configured");
  }
  mark("configuration_readiness", "PASS", "worker_configured");
  if (request.headers.get("Origin") !== url.origin) return fail(403, "origin");
  if (request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    mark("request_body_parsing", "SKIPPED", "unsupported_content_type");
    return fail(415, "content_type");
  }
  const requestLimit = platform.requestLimit ?? maxRequestBytes;
  if (Number(request.headers.get("Content-Length")) > requestLimit) {
    mark("request_body_parsing", "SKIPPED", "declared_body_size_limit");
    return fail(413, "too_large");
  }
  const ip = platform.clientAddress;
  if (!ip) {
    mark("rate_limiter", "SKIPPED", "missing_client_address");
    return fail(403, "client_address");
  }
  try {
    if (!(await config.limiter(ip))) {
      mark("rate_limiter", "FAIL", "rate_limit_exceeded");
      return fail(429, "rate_limit");
    }
    mark("rate_limiter", "PASS", "request_allowed");
  } catch {
    mark("rate_limiter", "FAIL", "binding_call_failed");
    mark("caught_exceptions", "FAIL", "rate_limiter_exception");
    return fail(503, "unavailable");
  }

  let body: unknown;
  try {
    body = await readJson(request.body, requestLimit);
    mark("request_body_parsing", "PASS", "json_parsed");
  } catch (error) {
    const limited = error instanceof BodyLimitError;
    mark("request_body_parsing", "FAIL", limited ? "streamed_body_size_limit" : "body_read_or_json_failed");
    mark("caught_exceptions", "FAIL", "body_parsing_exception");
    return limited ? fail(413, "too_large") : fail(400, "invalid_request");
  }
  let submission;
  try {
    submission = validateBody(body, mark);
  } catch (error) {
    const limited = error instanceof BodyLimitError;
    if (!limited) mark("pdf_image_validation", "FAIL", "attachment_validation_exception");
    mark("caught_exceptions", "FAIL", limited ? "attachment_size_limit" : "attachment_validation_exception");
    return limited ? fail(413, "too_large") : fail(400, "invalid_request");
  }
  if (!submission) return fail(422, "invalid_application");
  if (config.mode === "synthetic" && !submission.application.email.toLowerCase().endsWith("@example.test")) {
    mark("application_validation", "FAIL", "synthetic_mode_email_required");
    return fail(422, "synthetic_only");
  }

  const { turnstile_token, ...application } = submission;
  let verificationStage: "turnstile_request" | "turnstile_result" = "turnstile_request";
  try {
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: config.turnstileSecret, response: turnstile_token, remoteip: ip }),
      redirect: "error", signal: AbortSignal.timeout(8_000),
    });
    if (!verification.ok) {
      mark("turnstile_request", "FAIL", "siteverify_http_error", verification.status);
      return fail(503, "verification_unavailable");
    }
    mark("turnstile_request", "PASS", "siteverify_response_received", verification.status);
    verificationStage = "turnstile_result";
    const verified = await readJson(verification.body, 32_768);
    if (!isRecord(verified) || verified.success !== true) {
      mark("turnstile_result", "FAIL", "siteverify_rejected_or_invalid");
      return fail(403, "verification");
    }
    if (verified.hostname !== url.hostname || verified.action !== turnstileAction) {
      mark("turnstile_result", "FAIL", verified.hostname !== url.hostname ? "hostname_mismatch" : "action_mismatch");
      return fail(403, "verification");
    }
    mark("turnstile_result", "PASS", "token_verified");
  } catch {
    mark(verificationStage, "FAIL", verificationStage === "turnstile_request" ? "siteverify_request_failed" : "siteverify_body_invalid");
    mark("caught_exceptions", "FAIL", verificationStage === "turnstile_request" ? "siteverify_fetch_exception" : "siteverify_response_exception");
    return fail(503, "verification_unavailable");
  }

  let upstream: Response | undefined;
  let atsResponse: AtsResponseDiagnostics | undefined;
  try {
    upstream = await forward(config.target, JSON.stringify({
      action: "submit_application", [config.authField]: config.apiSecret, ...application,
    }), mark);
    mark("upstream_http_status", upstream.ok ? "PASS" : "FAIL",
      upstream.ok ? "ats_response_received" : "ats_http_error", upstream.status);
    if (!upstream.ok) {
      await upstream.body?.cancel();
      const status = [400, 401, 409, 413, 422, 429, 503].includes(upstream.status) ? upstream.status : 502;
      return fail(status, "ats_rejected");
    }
    // Temporary shape-only diagnostics for the successful HTTP response from Apps Script.
    const response = await readJson(upstream.body, 65_536);
    atsResponse = atsResponseDiagnostics(response, true);
    if (isStoredApplication(response)) {
      mark("upstream_response_validation", "PASS", "storage_confirmed", atsResponse);
      mark("final_response", "PASS", "received", 200);
      return reply(200, { success: true, application_id: response.application_id, status: "RECEIVED" });
    }
    const rejected = isRecord(response) && response.success === false;
    mark("upstream_response_validation", "FAIL", rejected ? "ats_rejected" : "invalid_receipt", atsResponse);
    return rejected ? fail(422, "ats_rejected") : fail(502, "invalid_ats_response");
  } catch {
    if (upstream) mark("upstream_response_validation", "FAIL", "ats_response_processing_failed",
      upstream.ok ? atsResponse ?? atsResponseDiagnostics(undefined, false) : undefined);
    mark("caught_exceptions", "FAIL", upstream ? "ats_response_exception" : "ats_request_exception");
    return fail(502, "ats_unavailable");
  }
}

export async function handleCareers(request: CareersRequest, env: CareersEnv, platform: Platform) {
  const url = new URL(request.url);
  if (url.pathname !== careersApi && url.pathname !== careersConfigApi) return reject(404, "not_found");
  const apply = url.pathname === careersApi;
  if (request.method !== (apply ? "POST" : "GET")) return reject(405, "method_not_allowed");
  if (!apply) {
    const config = configuration(env, url, platform, true);
    if (intakeClosed(env)) return reject(503, "closed");
    if (!config) return reject(503, "not_configured");
    return reply(200, { siteKey: config.siteKey, mode: config.mode });
  }

  // Only fixed labels, response statuses, flags and timing enter this record.
  const start = Date.now();
  const stages: Record<string, { status: StageStatus; reason: string; httpStatus?: number; atsResponse?: AtsResponseDiagnostics }> = Object.fromEntries(
    submissionStages.map(stage => [stage, { status: "SKIPPED", reason: "not_reached" }]),
  );
  const mark: Mark = (stage, status, reason, detail) => {
    const entry = { status, reason };
    stages[stage] = typeof detail === "number" ? { ...entry, httpStatus: detail } : detail ? { ...entry, atsResponse: detail } : entry;
  };
  mark("caught_exceptions", "SKIPPED", "no_exception");
  try {
    return await submitApplication(request, env, url, platform, mark);
  } catch (error) {
    mark("caught_exceptions", "FAIL", "unhandled_exception");
    mark("final_response", "FAIL", "worker_exception");
    throw error;
  } finally {
    const log = { event: "careers_submission_diagnostics", elapsedMs: Date.now() - start, stages };
    if (platform.writeLog) platform.writeLog(log);
    else console.info(log);
  }
}
