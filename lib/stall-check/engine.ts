/**
 * The free Stall Check. Rules only: no model, no network, nothing stored.
 * Answers map to the step of the Owned Workflow (Map, Cut, Chase, Check)
 * where the visitor's work stalls, one first move, and the rung we'd start on.
 */
import { frequencyPhrase } from "../opportunity/estimator";

export type StallStep = "map" | "cut" | "chase" | "check";
export type StartingRung = "first-workflow" | "blueprint" | "keep-running" | "not-yet";

export interface StallOption {
  value: string;
  label: string;
}

export interface StallQuestion {
  key: keyof StallAnswers;
  prompt: string;
  options: StallOption[];
}

export interface StallAnswers {
  workflow: string;
  frequency: string;
  owner: string;
  chase: string;
  review: string;
  cost: string;
}

export interface StallResult {
  step: StallStep;
  stepName: string;
  headline: string;
  firstMove: string;
  rung: StartingRung;
  rungLine: string;
  /** 0–100. How ready this workflow is for a first fix. */
  readiness: number;
  workflowLabel: string;
  intakeHref: string;
}

export const emptyAnswers: StallAnswers = {
  workflow: "",
  frequency: "",
  owner: "",
  chase: "",
  review: "",
  cost: "",
};

export const stallQuestions: StallQuestion[] = [
  {
    key: "workflow",
    prompt: "Where does work wait the longest?",
    options: [
      { value: "lead-intake", label: "New calls and leads" },
      { value: "estimate-follow-up", label: "Estimates and quotes" },
      { value: "customer-updates", label: "Customer updates" },
      { value: "internal-handoffs", label: "Handoffs between people" },
      { value: "manual-reporting", label: "Reports and status" },
      { value: "broad-ai", label: "Not sure yet" },
    ],
  },
  {
    key: "frequency",
    prompt: "How often does it happen?",
    options: [
      { value: "daily-multiple", label: "Several times a day" },
      { value: "daily", label: "Daily" },
      { value: "weekly", label: "Weekly" },
      { value: "occasional", label: "Now and then" },
    ],
  },
  {
    key: "owner",
    prompt: "Who owns the next step?",
    options: [
      { value: "clear-owner", label: "One named person" },
      { value: "shared-owner", label: "Whoever gets to it" },
      { value: "no-owner", label: "No one, really" },
    ],
  },
  {
    key: "chase",
    prompt: "How do follow-ups happen?",
    options: [
      { value: "memory", label: "Someone remembers" },
      { value: "list", label: "A list or calendar reminder" },
      { value: "automatic", label: "They go out on their own" },
    ],
  },
  {
    key: "review",
    prompt: "Does anyone check what slipped?",
    options: [
      { value: "weekly", label: "Yes, every week" },
      { value: "sometimes", label: "When something blows up" },
      { value: "never", label: "Not really" },
    ],
  },
  {
    key: "cost",
    prompt: "What does a stall cost you?",
    options: [
      { value: "high-impact", label: "Lost jobs or slow replies" },
      { value: "medium-impact", label: "Time and guesswork" },
      { value: "low-impact", label: "Mostly annoyance" },
    ],
  },
];

const workflowNouns: Record<string, string> = {
  "lead-intake": "new lead",
  "estimate-follow-up": "open estimate",
  "customer-updates": "customer update",
  "internal-handoffs": "handoff",
  "manual-reporting": "report",
  "broad-ai": "job",
};

const stepNames: Record<StallStep, string> = { map: "Map", cut: "Cut", chase: "Chase", check: "Check" };

const rungLines: Record<StartingRung, string> = {
  "first-workflow": "First Workflow: one fix, owned and running in 30 days.",
  blueprint: "Blueprint: map one workflow before anything is built.",
  "keep-running": "Keep Running: you have the basics. Add a workflow every 60 days.",
  "not-yet": "Not yet. Try the first move on your own. Come back when it repeats.",
};

const POINTS: Record<keyof StallAnswers, Record<string, number>> = {
  workflow: { "lead-intake": 3, "estimate-follow-up": 3, "customer-updates": 2, "internal-handoffs": 2, "manual-reporting": 2, "broad-ai": 0 },
  frequency: { "daily-multiple": 3, daily: 3, weekly: 2, occasional: 0 },
  owner: { "clear-owner": 3, "shared-owner": 1, "no-owner": 0 },
  chase: { automatic: 3, list: 2, memory: 0 },
  review: { weekly: 3, sometimes: 1, never: 0 },
  cost: { "high-impact": 3, "medium-impact": 2, "low-impact": 0 },
};
const MAX_POINTS = Object.values(POINTS).reduce((sum, table) => sum + Math.max(...Object.values(table)), 0);

/** True once every question has a valid answer. */
export function isComplete(answers: StallAnswers): boolean {
  return stallQuestions.every((question) =>
    question.options.some((option) => option.value === answers[question.key]),
  );
}

function labelFor(key: keyof StallAnswers, value: string): string {
  return stallQuestions.find((q) => q.key === key)?.options.find((o) => o.value === value)?.label ?? "";
}

/** Finds the first broken move, in method order. */
export function findStallStep(answers: StallAnswers): StallStep {
  if (answers.workflow === "broad-ai") return "map";
  if (answers.owner !== "clear-owner") return "cut";
  if (answers.chase === "memory") return "chase";
  return "check";
}

function firstMoveFor(step: StallStep, noun: string, answers: StallAnswers): string {
  switch (step) {
    case "map":
      return "Pick the job that repeats most. Watch it run once and write down every step.";
    case "cut":
      return `Put one name on the next step of every ${noun}. Drop one step nobody needs.`;
    case "chase":
      return `Set a reminder that fires when a ${noun} sits two days. Stop relying on memory.`;
    case "check":
      return answers.review === "weekly"
        ? `Keep the weekly review. Add one line: which ${noun} slipped, and why.`
        : `Hold 15 minutes every Friday. Ask which ${noun} slipped, and why.`;
  }
}

function headlineFor(step: StallStep, noun: string): string {
  switch (step) {
    case "map":
      return "You haven't mapped the stall yet.";
    case "cut":
      return `Your ${noun}s wait for an owner.`;
    case "chase":
      return `Your ${noun}s wait on someone's memory.`;
    case "check":
      return "Your work moves. Nobody checks what slipped.";
  }
}

/** Scores answers and returns the stall, first move, and starting rung. */
export function runStallCheck(answers: StallAnswers): StallResult {
  const points = (Object.keys(POINTS) as Array<keyof StallAnswers>).reduce(
    (sum, key) => sum + (POINTS[key][answers[key]] ?? 0),
    0,
  );
  const readiness = Math.round((points / MAX_POINTS) * 100);
  const step = findStallStep(answers);
  const noun = workflowNouns[answers.workflow] ?? "job";
  const lowStakes = answers.frequency === "occasional" && answers.cost === "low-impact";

  let rung: StartingRung;
  if (lowStakes) rung = "not-yet";
  else if (step === "map") rung = "blueprint";
  else if (step === "check" && answers.review === "weekly" && answers.chase === "automatic") rung = "keep-running";
  else rung = "first-workflow";

  return {
    step,
    stepName: stepNames[step],
    headline: headlineFor(step, noun),
    firstMove: firstMoveFor(step, noun, answers),
    rung,
    rungLine: rungLines[rung],
    readiness,
    workflowLabel: labelFor("workflow", answers.workflow) || "One workflow",
    intakeHref: buildStallIntakeHref(answers),
  };
}

export const STALL_CHECK_SOURCE = "stall-check";

/** Intake URL carrying raw answers. The result is recomputed on arrival, never trusted from the URL. */
export function buildStallIntakeHref(answers: StallAnswers): string {
  const params = new URLSearchParams();
  params.set("source", STALL_CHECK_SOURCE);
  for (const question of stallQuestions) {
    const value = answers[question.key];
    if (value) params.set(question.key, value);
  }
  return `/intake?${params.toString()}`;
}

export interface StallContext {
  answers: StallAnswers;
  result: StallResult;
  /** One line for the intake notification. */
  summary: string;
  frequency: string;
}

/** Rebuilds the Stall Check result from a query string. Unknown values are dropped. */
export function readStallContext(params: { get(name: string): string | null }): StallContext | null {
  if (params.get("source") !== STALL_CHECK_SOURCE) return null;
  const answers = { ...emptyAnswers };
  for (const question of stallQuestions) {
    const value = params.get(question.key) ?? "";
    if (question.options.some((option) => option.value === value)) answers[question.key] = value;
  }
  if (!isComplete(answers)) return null;
  const result = runStallCheck(answers);
  return {
    answers,
    result,
    summary: `Stall Check: stalls at ${result.stepName}. ${result.headline} First move: ${result.firstMove}`,
    frequency: frequencyPhrase(answers.frequency),
  };
}
