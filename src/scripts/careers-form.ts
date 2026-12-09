import type { Locale } from "../config/locales.ts";
import type { CareersCopy } from "../i18n/careers.ts";
import type { RegionOption } from "../i18n/region-options.ts";
import type { RecruitmentReadiness, RecruitmentService, SubmissionPhase } from "../services/recruitment.ts";
import { enhanceRegionField } from "./region-field.ts";
import { hasPdfSignature, resumeFileIssue } from "../services/resume-validation.ts";

type FormMessages = Pick<CareersCopy, "choose" | "replace" | "required" | "invalidEmail" | "invalidPhone"
  | "invalidConsent" | "oneFile" | "invalidType" | "invalidSize" | "invalidPdf" | "tooManyPages"
  | "pageImagesTooLarge" | "preparing" | "verifying" | "submitting" | "success" | "offline" | "failed"
  | "invalidRequest" | "unavailable" | "verificationFailed" | "conflict" | "requestTooLarge" | "invalidApplication"
  | "rateLimited" | "syntheticNotice" | "retry" | "noRegions" | "invalidRegion" | "checkingAvailability">;

function normalizePhone(value: string) {
  const digits = value.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15));
  if (!/^\+?[\d\s.()\-]+$/.test(digits)) return undefined;
  const international = digits.replace(/[\s.()\-]/g, "").replace(/^00/, "+");
  return /^\+[1-9]\d{6,14}$/.test(international) ? international : undefined;
}

export function enhanceCareerApplication(form: HTMLFormElement, ready: Promise<RecruitmentReadiness>) {
  const locale = form.dataset.locale as Locale;
  const text = JSON.parse(form.dataset.messages!) as FormMessages;
  const regions = JSON.parse(form.dataset.regionOptions!) as RegionOption[];
  const nationality = enhanceRegionField(form.querySelector<HTMLElement>('[data-region-field="nationality"]')!, regions, locale, text);
  const country = enhanceRegionField(form.querySelector<HTMLElement>('[data-region-field="country"]')!, regions, locale, text);
  const size = new Intl.NumberFormat(locale, { style: "unit", unit: "kilobyte", maximumFractionDigits: 1 });
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const fullName = input("fullName");
  const email = input("email");
  const phone = input("phone");
  const phoneHelp = form.querySelector<HTMLElement>("#career-phone-help")!;
  const city = input("city");
  const preferred = input("preferredField");
  const resume = input("resume");
  const consent = input("consent");
  const fieldset = form.querySelector("fieldset")!;
  const submit = form.querySelector<HTMLButtonElement>("[type=submit]")!;
  const drop = form.querySelector<HTMLElement>("[data-careers-drop]")!;
  const picker = form.querySelector("[data-file-picker]")!;
  const remove = form.querySelector<HTMLButtonElement>("[data-file-remove]")!;
  const fileName = form.querySelector("[data-file-name]")!;
  const fileSize = form.querySelector("[data-file-size]")!;
  const status = form.querySelector<HTMLElement>("[data-application-status]")!;
  const alert = form.querySelector<HTMLElement>("[data-application-error]")!;
  const availability = form.querySelector<HTMLElement>("[data-careers-availability]")!;
  const requiredFields = [fullName, email, phone, resume, consent];
  let file: File | undefined;
  let fileReady = false;
  let selection = 0;
  let fileProblem = "";
  let jobId: string | undefined;
  let attemptKey: string | undefined;
  let busy = false;
  let accepted = false;
  let service: RecruitmentService | undefined;

  function syncSubmit() {
    submit.disabled = !service || busy || accepted || !fileReady ||
      requiredFields.some((field) => message(field)) || !nationality.isValid() || !country.isValid();
  }

  function resetAttempt() {
    attemptKey = undefined;
    service?.discard();
  }

  function error(field: HTMLInputElement, message = "") {
    const output = form.querySelector<HTMLElement>(`[data-error="${field.name}"]`)!;
    output.textContent = message;
    output.hidden = !message;
    if (field === phone) {
      phoneHelp.hidden = Boolean(message);
      phone.setAttribute("aria-describedby", message ? output.id : phoneHelp.id);
    }
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function showFile(candidate?: File, problem = "") {
    fileProblem = problem;
    file = candidate;
    fileReady = false;
    if (!file) resume.value = "";
    fileName.textContent = file?.name ?? "";
    if (file) fileName.setAttribute("title", file.name);
    else fileName.removeAttribute("title");
    fileSize.textContent = file ? ` · ${size.format(file.size / 1000)}` : "";
    picker.textContent = file ? text.replace : text.choose;
    remove.hidden = !file;
    error(resume, fileProblem);
    syncSubmit();
  }

  function changeFile(files: readonly File[]) {
    resetAttempt();
    const selected = ++selection;
    const candidate = files[0];
    const issue = candidate && resumeFileIssue(candidate);
    if (files.length > 1) return showFile(undefined, text.oneFile);
    if (issue) return showFile(undefined, text[issue]);
    showFile(candidate);
    if (candidate) {
      void hasPdfSignature(candidate).catch(() => false).then((valid) => {
        if (selected !== selection || file !== candidate) return;
        if (!valid) showFile(undefined, text.invalidPdf);
        else {
          fileReady = true;
          syncSubmit();
        }
      });
    }
  }

  resume.addEventListener("change", () => changeFile(Array.from(resume.files ?? [])));
  remove.addEventListener("click", () => { changeFile([]); resume.focus(); });
  for (const eventName of ["dragenter", "dragover"] as const) drop.addEventListener(eventName, (event) => {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    if (!busy && !accepted) drop.dataset.dragging = "";
  });
  drop.addEventListener("dragleave", (event) => {
    if (!(event.relatedTarget instanceof Node) || !drop.contains(event.relatedTarget)) delete drop.dataset.dragging;
  });
  drop.addEventListener("drop", (event) => {
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    delete drop.dataset.dragging;
    if (!busy && !accepted) {
      resume.value = "";
      changeFile(Array.from(event.dataTransfer.files));
    }
  });

  function message(field: HTMLInputElement) {
    if (field === consent) return consent.checked ? "" : text.invalidConsent;
    if (field === resume) return fileReady ? "" : fileProblem || text.oneFile;
    if (!field.value.trim()) return text.required;
    if (field === email) {
      if (email.validity.typeMismatch) return text.invalidEmail;
      if (service?.mode === "synthetic" && !email.value.trim().toLowerCase().endsWith("@example.test")) return text.invalidEmail;
    }
    if (field === phone && !normalizePhone(phone.value)) return text.invalidPhone;
    return "";
  }
  for (const field of [fullName, email, phone]) field.addEventListener("blur", () => {
    if (!busy && !accepted) {
      error(field, message(field));
      syncSubmit();
    }
  });
  form.addEventListener("input", (event) => {
    resetAttempt();
    if (event.target === preferred) jobId = undefined;
    if (event.target instanceof HTMLInputElement && event.target.name && event.target !== resume && event.target.hasAttribute("aria-invalid")) {
      error(event.target);
    }
    syncSubmit();
  });
  form.addEventListener("change", syncSubmit);
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-career-job], [data-general-application]")) {
    link.addEventListener("click", () => {
      if (busy || accepted) return;
      if (link.dataset.careerJob || jobId) preferred.value = link.dataset.jobTitle ?? "";
      jobId = link.dataset.careerJob;
      resetAttempt();
    });
  }

  function update(phase: SubmissionPhase) {
    status.textContent = text[phase];
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!service || busy || accepted) return;
    alert.hidden = true;
    const errors = requiredFields.map((field) => {
      const problem = message(field);
      error(field, problem);
      return problem ? field : undefined;
    });
    const invalidNationality = nationality.validate() ? undefined : nationality.input;
    const invalidCountry = country.validate() ? undefined : country.input;
    const invalid = [errors[0], invalidNationality, errors[1], errors[2], invalidCountry, ...errors.slice(3)].find(Boolean);
    const internationalPhone = normalizePhone(phone.value);
    if (invalid || !file || !fileReady || !internationalPhone) { invalid?.focus(); return; }

    busy = true;
    syncSubmit();
    fieldset.disabled = true;
    fieldset.setAttribute("aria-busy", "true");
    let applicationId = "";
    let invalidResume = false;
    try {
      attemptKey ??= crypto.randomUUID();
      const result = await service.submit({
        fullName: fullName.value.trim(), email: email.value.trim(), phone: internationalPhone,
        ...(nationality.value.value ? { nationality: nationality.value.value } : {}),
        ...(country.value.value ? { country: country.value.value } : {}),
        ...(city.value.trim() ? { city: city.value.trim() } : {}),
        preferredField: preferred.value.trim(), ...(jobId ? { jobId } : {}), resume: file, consent: true, locale,
      }, { attemptKey, onProgress: (next) => { if (busy) update(next); } });
      if (result.kind === "stored") {
        accepted = true;
        applicationId = result.applicationId;
      } else if (result.kind === "invalid-resume") {
        invalidResume = true;
        showFile(undefined, text[result.issue]);
      } else alert.textContent = text[result.message];
    } catch {
      alert.textContent = navigator.onLine ? text.failed : text.offline;
    } finally {
      busy = false;
      fieldset.removeAttribute("aria-busy");
      fieldset.disabled = accepted;
      syncSubmit();
      status.textContent = accepted ? `${text.success} ${applicationId}` : "";
      if (invalidResume) resume.focus();
      else if (!accepted) {
        submit.textContent = text.retry;
        alert.hidden = false;
        alert.focus();
      }
    }
  });

  const closedNotice = availability.textContent;
  availability.textContent = text.checkingAvailability;
  void ready.then((readiness) => {
    if (readiness.kind !== "ready") {
      availability.textContent = readiness.kind === "closed" ? closedNotice : text.unavailable;
      return;
    }
    service = readiness.service;
    if (service.mode === "synthetic") availability.textContent = text.syntheticNotice;
    else {
      availability.hidden = true;
      submit.removeAttribute("aria-describedby");
    }
    syncSubmit();
  });
  fieldset.disabled = false;
}
