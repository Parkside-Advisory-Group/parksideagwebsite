export const intakeInterests = ["snapshot", "security-check", "blueprint"] as const;
export type IntakeInterest = (typeof intakeInterests)[number];

export const intakeReceivedMessages: Record<IntakeInterest, string> = {
  snapshot: "Got it. Anthony will reply by email to set up your free Snapshot.",
  "security-check": "Got it. Anthony will reply by email about your Security Check.",
  blueprint: "Got it. Anthony will reply by email about your Blueprint.",
};

const interestLabels: Record<IntakeInterest, string> = {
  snapshot: "Snapshot",
  "security-check": "Security Check",
  blueprint: "Blueprint",
};

/** Reads the intake door. Anything else is a Snapshot. */
export function readIntakeInterest(value: unknown): IntakeInterest {
  return value === "security-check" || value === "blueprint" ? value : "snapshot";
}

/** Stored in the existing source column. The database does not need a new field. */
export function intakeSourceFor(interest: IntakeInterest): string {
  return `intake:${interest}`;
}

/** Subject label for the internal notify email. */
export function intakeSubjectLabel(interest: IntakeInterest): string {
  return interestLabels[interest];
}

export function intakeSubjectLabelFromSource(source: string | undefined): string {
  if (source === "intake:security-check") return interestLabels["security-check"];
  if (source === "intake:blueprint") return interestLabels.blueprint;
  if (source === "intake:snapshot") return interestLabels.snapshot;
  return interestLabels.snapshot;
}

export interface IntakeSubmission {
  name: string;
  email: string;
  phone?: string;
  businessName: string;
  website?: string;
  industry?: string;
  primaryPain: string;
  frequencyOfIssue: string;
  currentProcess: string;
  peopleInvolved: string;
  toolsUsed: string;
  estimatedTimeLost: string;
  estimatedBusinessImpact: string;
  desiredOutcome: string;
  urgency: string;
  permissionToFollowUp: boolean;
  /** Identifies the intake entry point, such as "intake" or "opportunity-estimator". */
  source?: string;
  /** Which offer the visitor asked about. */
  interest?: IntakeInterest;
  /** Team size — captured by the Snapshot form. */
  teamSize?: string;
  /** What prompted the prospect to explore AI or systems now — Snapshot context field. */
  growthContext?: string;
  /** Honeypot. A person never fills this. */
  company_website?: string;
  /** Milliseconds from form mount to submit. */
  elapsedMs?: number;
}

const credentialPattern =
  /\b(password|passcode|pwd)\s*[:=]|\bapi[_ -]?key\s*[:=]|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-[A-Za-z0-9]{20,}/i;

const SHORT_FIELD_LIMIT = 200;
const LONG_FIELD_LIMIT = 2000;
const EMAIL_LIMIT = 254;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const shortFields = [
  "name",
  "phone",
  "businessName",
  "website",
  "industry",
  "urgency",
  "frequencyOfIssue",
  "peopleInvolved",
  "toolsUsed",
  "estimatedTimeLost",
] as const;

const longFields = ["primaryPain", "currentProcess", "estimatedBusinessImpact", "desiredOutcome"] as const;

const fieldLabels: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  businessName: "Business name",
  website: "Website",
  industry: "Business type",
  urgency: "Urgency",
  frequencyOfIssue: "How often",
  peopleInvolved: "People involved",
  toolsUsed: "Tools",
  estimatedTimeLost: "Time lost",
  primaryPain: "What keeps stalling",
  currentProcess: "How it is handled today",
  estimatedBusinessImpact: "Business impact",
  desiredOutcome: "Desired outcome",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Removes control characters. Short fields collapse each run to one space.
 * Long answers may keep line breaks.
 */
export function stripControlCharacters(value: string, keepNewlines = false): string {
  if (keepNewlines) return value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "");
  return value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();
}

/**
 * Validates required intake fields and guardrails before record creation.
 * Malformed payloads return field errors and never throw.
 */
export function validateIntakeSubmission(submission: unknown): string[] {
  if (!isRecord(submission)) {
    return ["A complete intake is required."];
  }

  const errors: string[] = [];
  const name = readString(submission.name);
  const email = readString(submission.email);
  const businessName = readString(submission.businessName);
  const primaryPain = readString(submission.primaryPain);
  const currentProcess = readString(submission.currentProcess);

  if (!name) errors.push("Name is required.");
  if (email.length > EMAIL_LIMIT || !emailPattern.test(email)) errors.push("A valid email is required.");
  if (!businessName) errors.push("Business name is required.");
  if (!primaryPain) errors.push("Primary workflow pain is required.");
  if (!currentProcess) errors.push("Current process is required.");
  if (submission.permissionToFollowUp !== true) errors.push("Permission to follow up is required.");

  for (const field of shortFields) {
    const value = readString(submission[field]);
    if (value.length > SHORT_FIELD_LIMIT) {
      errors.push(`${fieldLabels[field]} must be ${SHORT_FIELD_LIMIT} characters or fewer.`);
    }
  }
  for (const field of longFields) {
    const value = readString(submission[field]);
    if (value.length > LONG_FIELD_LIMIT) {
      errors.push(`${fieldLabels[field]} must be ${LONG_FIELD_LIMIT} characters or fewer.`);
    }
  }

  const combinedText = Object.values(submission)
    .filter((value): value is string => typeof value === "string")
    .join(" ");
  if (credentialPattern.test(combinedText)) {
    errors.push("Please don't include passwords or keys. Describe the step instead.");
  }

  return errors;
}

const optionalTextFields = [
  "phone",
  "website",
  "industry",
  "frequencyOfIssue",
  "peopleInvolved",
  "toolsUsed",
  "estimatedTimeLost",
  "estimatedBusinessImpact",
  "desiredOutcome",
  "urgency",
  "source",
  "teamSize",
  "growthContext",
] as const;

/** Fills optional text fields so downstream scoring never reads a missing string. */
export function normalizeIntakeSubmission(submission: IntakeSubmission): IntakeSubmission {
  const normalized: IntakeSubmission = {
    ...submission,
    name: stripControlCharacters(submission.name),
    email: stripControlCharacters(submission.email),
    businessName: stripControlCharacters(submission.businessName),
    primaryPain: stripControlCharacters(submission.primaryPain, true),
    currentProcess: stripControlCharacters(submission.currentProcess, true),
    interest: readIntakeInterest(submission.interest),
  };

  for (const field of optionalTextFields) {
    const value = normalized[field];
    if (typeof value !== "string") {
      delete normalized[field];
      continue;
    }
    const keepNewlines = (longFields as readonly string[]).includes(field);
    normalized[field] = stripControlCharacters(value, keepNewlines);
  }

  normalized.industry ??= "";
  normalized.frequencyOfIssue ??= "";
  normalized.peopleInvolved ??= "";
  normalized.toolsUsed ??= "";
  normalized.estimatedTimeLost ??= "";
  normalized.estimatedBusinessImpact ??= "";
  normalized.desiredOutcome ??= "";
  normalized.urgency ??= "";

  return normalized;
}

export const INTAKE_MAX_BYTES = 20_000;
export const INTAKE_MIN_ELAPSED_MS = 3_000;

/** A filled honeypot, a missing timer, or a too-fast submit skips storage and email. */
export function isSilentIntake(submission: IntakeSubmission): boolean {
  if (typeof submission.company_website === "string" && submission.company_website.trim() !== "") return true;
  return typeof submission.elapsedMs !== "number" || !Number.isFinite(submission.elapsedMs) || submission.elapsedMs < INTAKE_MIN_ELAPSED_MS;
}
