export interface EstimatorState {
  teamSize: string;
  workflowType: string;
  frequency: string;
  tools: string[];
  ownership: string;
  examples: string;
  impact: string;
  urgency: string;
}

export interface EstimatorOption {
  label: string;
  value: string;
  score: number;
}

export interface EstimatorTakeaways {
  working: string;
  leak: string | null;
  next: string;
}

export interface EstimatorResult {
  score: number;
  band: "ready" | "close" | "early";
  headline: string;
  recommendation: string;
  nextStep: string;
  takeaways: EstimatorTakeaways;
  limitNote: string;
  honesty: string | null;
}

export const STRONG_STARTING_SCORE = 18;
export const PROMISING_SCORE = 12;
export const ESTIMATOR_MAX_SCORE = 23;

export const initialEstimatorState: EstimatorState = {
  teamSize: "",
  workflowType: "",
  frequency: "",
  tools: [],
  ownership: "",
  examples: "",
  impact: "",
  urgency: "",
};

export const teamSizeOptions: EstimatorOption[] = [
  { label: "1–5", value: "1-5", score: 1 },
  { label: "6–20", value: "6-20", score: 2 },
  { label: "21–75", value: "21-75", score: 3 },
  { label: "76+", value: "76-plus", score: 3 },
];

export const workflowOptions: EstimatorOption[] = [
  { label: "Missed calls", value: "lead-intake", score: 3 },
  { label: "Estimate follow-up", value: "estimate-follow-up", score: 3 },
  { label: "Customer updates", value: "customer-updates", score: 2 },
  { label: "Reports", value: "manual-reporting", score: 2 },
  { label: "Handoffs", value: "internal-handoffs", score: 2 },
  { label: "Not sure yet", value: "broad-ai", score: 0 },
];

export const frequencyOptions: EstimatorOption[] = [
  { label: "Several times a day", value: "daily-multiple", score: 3 },
  { label: "Daily", value: "daily", score: 3 },
  { label: "Weekly", value: "weekly", score: 2 },
  { label: "Now and then", value: "occasional", score: 0 },
];

export const toolOptions = ["Email", "Spreadsheets", "CRM", "Calendar", "Phone or text", "A task list"];

export const ownershipOptions: EstimatorOption[] = [
  { label: "One person", value: "clear-owner", score: 3 },
  { label: "A few people", value: "shared-owner", score: 1 },
  { label: "No one", value: "no-owner", score: 0 },
];

export const examplesOptions: EstimatorOption[] = [
  { label: "A recent example", value: "examples-ready", score: 3 },
  { label: "Scattered examples", value: "examples-scattered", score: 1 },
  { label: "Not yet", value: "no-examples", score: 0 },
];

export const impactOptions: EstimatorOption[] = [
  { label: "Lost work or slow replies", value: "high-impact", score: 3 },
  { label: "Harder to see the work", value: "medium-impact", score: 2 },
  { label: "Mostly convenience", value: "low-impact", score: 0 },
];

export const urgencyOptions: EstimatorOption[] = [
  { label: "This quarter", value: "this-quarter", score: 2 },
  { label: "Soon", value: "soon", score: 1 },
  { label: "Just looking", value: "exploring", score: 0 },
];

type ParamSource = { get(name: string): string | null };

function getScore(options: EstimatorOption[], value: string): number {
  return options.find((option) => option.value === value)?.score ?? 0;
}

function optionLabel(options: EstimatorOption[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

function pickOption(params: ParamSource, key: string, options: EstimatorOption[]): string {
  const value = params.get(key) ?? "";
  return options.some((option) => option.value === value) ? value : "";
}

const RESULT_LIMIT =
  "Built from your answers. Four questions can't see the whole job, so treat this as a starting point.";

interface WorkflowPhrase {
  sentence: string;
  plural: boolean;
  job: string;
}

const workflowPhrases: Record<string, WorkflowPhrase> = {
  "lead-intake": { sentence: "missed calls", plural: true, job: "missed call" },
  "estimate-follow-up": { sentence: "estimate follow-up", plural: false, job: "estimate follow-up job" },
  "customer-updates": { sentence: "customer updates", plural: true, job: "customer update" },
  "manual-reporting": { sentence: "reports", plural: true, job: "report" },
  "internal-handoffs": { sentence: "handoffs", plural: true, job: "handoff" },
};

const oftenPhrases: Record<string, string> = {
  "daily-multiple": "several times a day",
  daily: "every day",
  weekly: "every week",
  occasional: "now and then",
};

const ownerPhrases: Record<string, string> = {
  "clear-owner": "one person owns the next step",
  "shared-owner": "a few people share the next step",
  "no-owner": "no one owns the next step",
};

const costPhrases: Record<string, string> = {
  "high-impact": "lost work and slow replies",
  "medium-impact": "work you can't see",
  "low-impact": "mostly convenience",
};

const toolPhrases: Record<string, string> = {
  Email: "email",
  Spreadsheets: "spreadsheets",
  CRM: "CRM",
  Calendar: "calendar",
  "Phone or text": "phone or text",
  "A task list": "a task list",
};

function workflowPhrase(state: EstimatorState): WorkflowPhrase | null {
  return workflowPhrases[state.workflowType] ?? null;
}

function toolNames(state: EstimatorState): string[] {
  return state.tools.map((tool) => toolPhrases[tool] ?? tool.toLowerCase());
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function readyHeadline(work: WorkflowPhrase | null): string {
  if (!work) return "This work is ready to fix.";
  return work.plural ? `Your ${work.sentence} are ready to fix.` : `Your ${work.sentence} is ready to fix.`;
}

function readyEcho(state: EstimatorState): string {
  const often = oftenPhrases[state.frequency] ?? null;
  const owner = ownerPhrases[state.ownership] ?? null;
  const cost = costPhrases[state.impact] ?? null;
  if (often && owner && cost) {
    return `It happens ${often}, ${owner}, and when it slips it costs you ${cost}.`;
  }
  if (often && owner) return `It happens ${often}, and ${owner}.`;
  if (often && cost) return `It happens ${often}, and when it slips it costs you ${cost}.`;
  if (owner && cost) return `${capitalize(owner)}, and when it slips it costs you ${cost}.`;
  if (often) return `It happens ${often}.`;
  if (owner) return `${capitalize(owner)}.`;
  if (cost) return `When it slips it costs you ${cost}.`;
  return "The repeated work is clear enough to look at.";
}

function readyWorking(state: EstimatorState): string {
  const owner = state.ownership === "clear-owner";
  const example = state.examples === "examples-ready";
  if (owner && example) return "You have an owner and a recent example. That's most of the work.";
  if (owner) return "You have an owner. That's most of the work.";
  if (example) return "You have a recent example. That's most of the work.";
  return "The work is clear enough to look at.";
}

function toolGap(state: EstimatorState): string | null {
  const [first, second] = toolNames(state);
  if (!first || !second) return null;
  return `The gap between ${first} and ${second}, where a job sits until someone remembers it.`;
}

function daysBetweenSteps(): string {
  return "The days between steps, when nothing tells anyone to act.";
}

function ownershipLeak(state: EstimatorState): string | null {
  if (state.ownership === "shared-owner") return "Shared work waits. Everyone assumes someone else has it.";
  if (state.ownership === "no-owner") return "No one owns the next step, so nothing triggers it.";
  if (state.examples === "examples-scattered") return "The examples are spread out, so the stall is hard to see.";
  return null;
}

function bringJob(work: WorkflowPhrase | null): string {
  const job = work?.job ?? "job";
  return `Bring one recent ${job} to a free Snapshot. We'll show you the day it stalled and the first fix.`;
}

function closeHeadline(work: WorkflowPhrase | null): string {
  if (!work) return "One thing is loose.";
  return `Your ${work.sentence} ${work.plural ? "are" : "is"} close. One thing is loose.`;
}

function closeEcho(state: EstimatorState): string {
  const often = oftenPhrases[state.frequency] ?? null;
  const owner = ownerPhrases[state.ownership] ?? null;
  const cost = costPhrases[state.impact] ?? null;
  const sharedWait = state.ownership === "shared-owner" ? ", so it waits for whoever sees it first" : "";
  const ownerClause = owner ? `${owner}${sharedWait}` : null;
  if (often && cost && ownerClause) {
    return `It happens ${often} and costs you ${cost}. But ${ownerClause}.`;
  }
  if (often && cost) return `It happens ${often} and costs you ${cost}.`;
  if (often && ownerClause) return `It happens ${often}. But ${ownerClause}.`;
  if (cost && ownerClause) return `It costs you ${cost}. But ${ownerClause}.`;
  if (ownerClause) return `${capitalize(ownerClause)}.`;
  if (often) return `It happens ${often}.`;
  if (cost) return `It costs you ${cost}.`;
  return "The work is real. One piece is still loose.";
}

function closeNext(state: EstimatorState, work: WorkflowPhrase | null): string {
  const looseOwner = state.ownership === "shared-owner" || state.ownership === "no-owner";
  if (looseOwner) {
    const onWork = work ? ` on ${work.sentence}` : "";
    return `Pick one person to own the next step${onWork}. Then bring one example to a free Snapshot.`;
  }
  return bringJob(work);
}

function earlyEcho(state: EstimatorState, work: WorkflowPhrase | null): string {
  const often = oftenPhrases[state.frequency] ?? null;
  const cost = costPhrases[state.impact] ?? null;
  if (!work) return "You haven't picked a workflow yet. That's normal, and it's the first step.";
  if (state.frequency === "occasional" && often) {
    return `${capitalize(work.sentence)} happens ${often}, so automating it may not pay back yet.`;
  }
  if (state.impact === "low-impact" && cost) {
    return `Today it's ${cost}. It's worth fixing, but it isn't urgent.`;
  }
  return "Start with the one task that repeats.";
}

/** Lines that echo the visitor's answers. Missing answers are left out, never left as blanks. */
export function estimatorTakeaways(state: EstimatorState): EstimatorTakeaways {
  const work = workflowPhrase(state);
  const score = scoreEstimator(state);
  if (score >= STRONG_STARTING_SCORE) {
    return {
      working: readyWorking(state),
      leak: toolGap(state) ?? daysBetweenSteps(),
      next: bringJob(work),
    };
  }
  if (score >= PROMISING_SCORE) {
    return {
      working: state.frequency && state.frequency !== "occasional"
        ? "The work is real and it repeats."
        : "The work is real.",
      leak: ownershipLeak(state) ?? toolGap(state) ?? daysBetweenSteps(),
      next: closeNext(state, work),
    };
  }
  return {
    working: "You're looking before you buy. That's the right order.",
    leak: ownershipLeak(state),
    next: "Pick the one task your team repeats every week. Or book a free Snapshot and we'll pick it together.",
  };
}

function scoreEstimator(state: EstimatorState): number {
  return (
    getScore(teamSizeOptions, state.teamSize) +
    getScore(workflowOptions, state.workflowType) +
    getScore(frequencyOptions, state.frequency) +
    Math.min(state.tools.length, 3) +
    getScore(ownershipOptions, state.ownership) +
    getScore(examplesOptions, state.examples) +
    getScore(impactOptions, state.impact) +
    getScore(urgencyOptions, state.urgency)
  );
}

function snapshotCta(work: WorkflowPhrase | null): string {
  if (!work) return "Book a free Snapshot";
  return `Book a Snapshot on your ${work.sentence}`;
}

/** Scores a workflow the same way on the homepage check and the full estimator. */
export function calculateEstimatorResult(state: EstimatorState): EstimatorResult {
  const score = scoreEstimator(state);
  const work = workflowPhrase(state);
  const takeaways = estimatorTakeaways(state);
  const nextStep = snapshotCta(work);
  const limitNote = RESULT_LIMIT;

  if (score >= STRONG_STARTING_SCORE) {
    return {
      score,
      band: "ready",
      headline: readyHeadline(work),
      recommendation: readyEcho(state),
      nextStep,
      takeaways,
      limitNote,
      honesty: null,
    };
  }

  if (score >= PROMISING_SCORE) {
    return {
      score,
      band: "close",
      headline: closeHeadline(work),
      recommendation: closeEcho(state),
      nextStep,
      takeaways,
      limitNote,
      honesty: null,
    };
  }

  return {
    score,
    band: "early",
    headline: work ? `Start smaller than ${work.sentence}.` : "Start with one workflow.",
    recommendation: earlyEcho(state, work),
    nextStep,
    takeaways,
    limitNote,
    honesty: "You may not need outside help yet. If that changes, we're here.",
  };
}

export function estimatorStateFromParams(params: ParamSource): EstimatorState {
  const tools = (params.get("tools") ?? "")
    .split(",")
    .map((tool) => tool.trim())
    .filter((tool) => toolOptions.includes(tool));

  return {
    teamSize: pickOption(params, "team", teamSizeOptions),
    workflowType: pickOption(params, "workflow", workflowOptions),
    frequency: pickOption(params, "frequency", frequencyOptions),
    tools,
    ownership: pickOption(params, "ownership", ownershipOptions),
    examples: pickOption(params, "examples", examplesOptions),
    impact: pickOption(params, "impact", impactOptions),
    urgency: pickOption(params, "urgency", urgencyOptions),
  };
}

export function estimatorStateHasAnswers(state: EstimatorState): boolean {
  return Boolean(
    state.teamSize ||
      state.workflowType ||
      state.frequency ||
      state.tools.length ||
      state.ownership ||
      state.examples ||
      state.impact ||
      state.urgency,
  );
}

function appendState(params: URLSearchParams, state: EstimatorState): void {
  const entries: Array<[string, string]> = [
    ["team", state.teamSize],
    ["workflow", state.workflowType],
    ["frequency", state.frequency],
    ["ownership", state.ownership],
    ["examples", state.examples],
    ["impact", state.impact],
    ["urgency", state.urgency],
  ];

  for (const [key, value] of entries) {
    if (value) params.set(key, value);
  }
  if (state.tools.length > 0) params.set("tools", state.tools.join(","));
}

/** Full estimator URL, carrying answers from the short homepage check. */
export function buildEstimatorHref(state: EstimatorState): string {
  const params = new URLSearchParams();
  appendState(params, state);
  const query = params.toString();
  return query ? `/opportunity-estimator?${query}` : "/opportunity-estimator";
}

/** Intake URL whose answers are recomputed on arrival, not trusted from a score parameter. */
export function buildIntakeHref(state: EstimatorState): string {
  const params = new URLSearchParams();
  params.set("source", "opportunity-estimator");
  appendState(params, state);
  return `/intake?${params.toString()}`;
}

export interface EstimatorContext {
  state: EstimatorState;
  result: EstimatorResult;
  workflowLabel: string;
  summary: string;
}

/** Rebuilds estimator context from a query string. Unknown values are dropped. */
export function readEstimatorContext(params: ParamSource): EstimatorContext | null {
  if (params.get("source") !== "opportunity-estimator") return null;
  const state = estimatorStateFromParams(params);
  if (!estimatorStateHasAnswers(state)) return null;
  const result = calculateEstimatorResult(state);
  const workflowLabel = optionLabel(workflowOptions, state.workflowType) || "One workflow";

  return {
    state,
    result,
    workflowLabel,
    summary: [workflowLabel, result.headline].filter(Boolean).join(". "),
  };
}
