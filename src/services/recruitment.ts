import type { Locale } from "../config/locales.ts";
import { careersApi, careersConfigApi, isRecord, isStoredApplication } from "./recruitment-contract.ts";
import { getTurnstileToken } from "./careers-turnstile.ts";
import type { ResumeIssue } from "./resume-validation.ts";

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  description: string;
}

// Internal UI types. An approved adapter will translate these to and from the existing API.
export interface CareerApplication {
  fullName: string;
  email: string;
  phone: string;
  nationality?: string;
  country?: string;
  city?: string;
  preferredField: string;
  jobId?: string;
  resume: File;
  consent: true;
  locale: Locale;
}

export type SubmissionPhase = "preparing" | "verifying" | "submitting";
const httpErrors = {
  400: "invalidRequest", 401: "unavailable", 403: "verificationFailed", 409: "conflict",
  413: "requestTooLarge", 422: "invalidApplication", 429: "rateLimited", 502: "unavailable", 503: "unavailable",
} as const;
type SubmissionError = typeof httpErrors[keyof typeof httpErrors] | "offline" | "failed";
export type ApplicationOutcome =
  | { kind: "stored"; applicationId: string }
  | { kind: "invalid-resume"; issue: ResumeIssue }
  | { kind: "rejected"; message: SubmissionError };

export interface RecruitmentService {
  mode: "synthetic" | "live";
  submit(
    application: CareerApplication,
    options: { attemptKey: string; onProgress: (phase: SubmissionPhase) => void },
  ): Promise<ApplicationOutcome>;
  discard(): void;
}

export type RecruitmentReadiness =
  | { kind: "ready"; service: RecruitmentService }
  | { kind: "closed" | "unavailable" };

export async function getRecruitmentService(container: HTMLElement): Promise<RecruitmentReadiness> {
  let settings: unknown;
  try {
    const response = await fetch(careersConfigApi, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    settings = await response.json();
    if (!response.ok) {
      return { kind: response.status === 503 && isRecord(settings) && settings.code === "closed" ? "closed" : "unavailable" };
    }
  } catch { return { kind: "unavailable" }; }
  if (!isRecord(settings) || typeof settings.siteKey !== "string" || !settings.siteKey.trim() ||
    (settings.mode !== "synthetic" && settings.mode !== "live")) return { kind: "unavailable" };
  const { siteKey } = settings;
  let prepared: { key: string; body: string } | undefined;

  const service: RecruitmentService = {
    mode: settings.mode,
    discard() { prepared = undefined; },
    async submit(application, { attemptKey, onProgress }) {
      if (prepared?.key !== attemptKey) {
        onProgress("preparing");
        const pdf = await import("./resume-pdf.ts");
        try {
          const documents = await pdf.prepareResume(application.resume);
          prepared = {
            key: attemptKey,
            body: JSON.stringify({
              application: {
                full_name: application.fullName, email: application.email, phone: application.phone,
                nationality: application.nationality ?? "", country: application.country ?? "",
                city: application.city ?? "", preferred_field: application.preferredField,
                job_id: application.jobId ?? "", locale: application.locale, consent: application.consent,
                idempotency_key: attemptKey,
              },
              file_name: application.resume.name, ...documents,
            }),
          };
        } catch (error) {
          if (error instanceof pdf.ResumeError) return { kind: "invalid-resume", issue: error.issue };
          return { kind: "rejected", message: "failed" };
        }
      }
      onProgress("verifying");
      let token: string;
      try { token = await getTurnstileToken(container, siteKey, application.locale); }
      catch { return { kind: "rejected", message: "verificationFailed" }; }
      onProgress("submitting");
      // The application bytes stay identical on retry. Turnstile tokens are single-use.
      const body = prepared.body.slice(0, -1) + ',"turnstile_token":' + JSON.stringify(token) + "}";
      try {
        const response = await fetch(careersApi, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body, redirect: "error", signal: AbortSignal.timeout(70_000),
        });
        if (!response.ok) {
          return { kind: "rejected", message: httpErrors[response.status as keyof typeof httpErrors] ?? "failed" };
        }
        const result: unknown = await response.json().catch(() => undefined);
        if (!isStoredApplication(result)) return { kind: "rejected", message: "unavailable" };
        prepared = undefined;
        return { kind: "stored", applicationId: result.application_id };
      } catch { return { kind: "rejected", message: navigator.onLine ? "unavailable" : "offline" }; }
    },
  };
  return { kind: "ready", service };
}
