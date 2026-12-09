import type { Locale } from "../config/locales.ts";

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  description: string;
}

export interface UploadRules {
  extensions: readonly string[];
  maxBytes?: number;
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

export type SubmissionProgress = { phase: "uploading"; percent?: number } | { phase: "submitting" };
export type ApplicationOutcome =
  | { kind: "stored" }
  | { kind: "network-error" | "rejected" };

export interface RecruitmentService {
  submit(
    application: CareerApplication,
    options: { attemptKey: string; onProgress: (progress: SubmissionProgress) => void },
  ): Promise<ApplicationOutcome>;
}

// Reserved for an approved, secure integration. There is no live transport in this phase.
export function getRecruitmentService(): RecruitmentService | undefined {
  return undefined;
}
