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
  band: "ready" | "close" | "early" | null;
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

const RESULT_LIMIT = "A few questions can't see the whole job, so treat this as a starting point.";
const READY_RATIO = STRONG_STARTING_SCORE / ESTIMATOR_MAX_SCORE;
const CLOSE_RATIO = PROMISING_SCORE / ESTIMATOR_MAX_SCORE;

interface WorkflowPhrase {
  sentence: string;
  headline: string;
  plural: boolean;
  headlinePlural: boolean;
  job: string;
}

const workflowPhrases: Record<string, WorkflowPhrase> = {
  "lead-intake": {
    sentence: "missed calls",
    headline: "missed-call follow-up",
    plural: true,
    headlinePlural: false,
    job: "missed call from last week",
  },
  "estimate-follow-up": {
    sentence: "estimate follow-up",
    headline: "estimate follow-up",
    plural: false,
    headlinePlural: false,
    job: "estimate that went quiet",
  },
  "customer-updates": {
    sentence: "customer updates",
    headline: "customer updates",
    plural: true,
    headlinePlural: true,
    job: "customer update that went out late",
  },
  "manual-reporting": {
    sentence: "reports",
    headline: "reports",
    plural: true,
    headlinePlural: true,
    job: "report you rebuilt by hand",
  },
  "internal-handoffs": {
    sentence: "handoffs",
    headline: "handoffs",
    plural: true,
    headlinePlural: true,
    job: "handoff that dropped",
  },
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

function slipPronoun(work: WorkflowPhrase | null): "they" | "it" {
  return work?.plural ? "they" : "it";
}

function costClause(work: WorkflowPhrase | null, impact: string): string | null {
  const pronoun = slipPronoun(work);
  const slip = work?.plural ? "slip" : "slips";
  if (impact === "high-impact") return `when ${pronoun} ${slip} it costs you jobs and slow replies`;
  if (impact === "medium-impact") return `when ${pronoun} ${slip} nobody can see where things stand`;
  if (impact === "low-impact") return `when ${pronoun} ${slip} it's mostly an inconvenience`;
  return null;
}

const CORE_ANSWER_MINIMUM = 3;

/** How many of workflow, frequency, ownership, and impact are still needed before a band. */
export function coreAnswersRemaining(state: EstimatorState): number {
  const answered = [state.workflowType, state.frequency, state.ownership, state.impact].filter(Boolean).length;
  return Math.max(0, CORE_ANSWER_MINIMUM - answered);
}

export function canShowVerdict(state: EstimatorState): boolean {
  return coreAnswersRemaining(state) === 0;
}

function verdictPrompt(state: EstimatorState): string {
  const remaining = coreAnswersRemaining(state);
  return remaining === 1 ? "Answer 1 more to see your result." : `Answer ${remaining} more to see your result.`;
}

/** In-sentence frequency, used when an intake form is prefilled from the check. */
export function frequencyPhrase(value: string): string {
  return oftenPhrases[value] ?? "";
}

function verb(work: WorkflowPhrase | null): "happen" | "happens" {
  return work?.plural ? "happen" : "happens";
}

function subject(work: WorkflowPhrase | null): "They" | "It" {
  return work?.plural ? "They" : "It";
}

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
  return work.headlinePlural
    ? `Your ${work.headline} are ready to fix.`
    : `Your ${work.headline} is ready to fix.`;
}

function joinClauses(clauses: string[]): string {
  if (clauses.length === 1) {
    const only = clauses[0];
    return /^(It|They) /.test(only) ? only : capitalize(only);
  }
  if (clauses.length === 2) return `${clauses[0]}, and ${clauses[1]}`;
  return `${clauses.slice(0, -1).join(", ")}, and ${clauses[clauses.length - 1]}`;
}

function readyEcho(state: EstimatorState, work: WorkflowPhrase | null): string {
  const often = oftenPhrases[state.frequency] ?? null;
  const owner = ownerPhrases[state.ownership] ?? null;
  const cost = costClause(work, state.impact);
  const clauses: string[] = [];
  if (often) clauses.push(`${subject(work)} ${verb(work)} ${often}`);
  if (owner) clauses.push(owner);
  if (cost) clauses.push(cost);
  if (clauses.length === 0) return "The repeated work is clear enough to look at.";
  return `${joinClauses(clauses)}.`;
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
  const job = work?.job ?? "recent job";
  return `Bring one ${job} to a free Snapshot. We'll show you the day it stalled and the first fix.`;
}

function closeHeadline(work: WorkflowPhrase | null): string {
  if (!work) return "One thing is loose.";
  const agreement = work.headlinePlural ? "are" : "is";
  return `Your ${work.headline} ${agreement} close. One thing is loose.`;
}

function frequencyCostSentence(state: EstimatorState, work: WorkflowPhrase | null): string | null {
  const often = oftenPhrases[state.frequency] ?? null;
  const cost = costClause(work, state.impact);
  if (often && cost) return `${subject(work)} ${verb(work)} ${often}, and ${cost}.`;
  if (often) return `${subject(work)} ${verb(work)} ${often}.`;
  if (cost) return `${capitalize(cost)}.`;
  return null;
}

function closeOwnerSentence(state: EstimatorState): string | null {
  if (state.ownership === "shared-owner") {
    return "But a few people share the next step, so it waits for whoever sees it first.";
  }
  if (state.ownership === "no-owner") return "But no one owns the next step.";
  if (state.ownership === "clear-owner") {
    if (state.examples === "examples-scattered") return "One person owns it, but the examples are spread out.";
    if (state.examples === "no-examples") return "One person owns it, but there's no recent example to look at yet.";
    return "One person owns it, but nothing reminds them when it's time to act.";
  }
  return null;
}

function closeEcho(state: EstimatorState, work: WorkflowPhrase | null): string {
  const sentences = [frequencyCostSentence(state, work), closeOwnerSentence(state)].filter(
    (sentence): sentence is string => Boolean(sentence),
  );
  return sentences.join(" ") || "The work is real. One piece is still loose.";
}

function closeNext(state: EstimatorState, work: WorkflowPhrase | null): string {
  const looseOwner = state.ownership === "shared-owner" || state.ownership === "no-owner";
  if (looseOwner) {
    const onWork = work ? ` on ${work.sentence}` : "";
    return `Pick one person to own the next step${onWork}. Then bring one example to a free Snapshot.`;
  }
  return bringJob(work);
}

function earlyHeadline(work: WorkflowPhrase | null): string {
  if (!work) return "Start with one workflow.";
  return `Your ${work.headline} can wait.`;
}

function earlyEcho(state: EstimatorState, work: WorkflowPhrase | null): string {
  const often = oftenPhrases[state.frequency] ?? null;
  if (!work) return "You haven't picked a workflow yet. That's normal, and it's the first step.";
  if (state.frequency === "occasional" && often) {
    return `${capitalize(work.sentence)} ${verb(work)} ${often}, so automating it may not pay back yet.`;
  }
  if (state.impact === "low-impact") {
    const clause = costClause(work, state.impact);
    const lead = clause ? `${capitalize(clause)}.` : "When it slips it's mostly an inconvenience.";
    return `${lead} It's worth fixing, but it isn't urgent.`;
  }
  if (often) {
    return `${capitalize(work.sentence)} ${verb(work)} ${often}. It's real, but a few pieces need to be in place first.`;
  }
  return "It's real, but a few pieces need to be in place first.";
}

function takeawaysFor(
  state: EstimatorState,
  band: EstimatorResult["band"],
  work: WorkflowPhrase | null,
): EstimatorTakeaways {
  if (band === "ready") {
    return {
      working: readyWorking(state),
      leak: toolGap(state) ?? daysBetweenSteps(),
      next: bringJob(work),
    };
  }
  if (band === "close") {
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

/** Lines that echo the visitor's answers. Missing answers are left out, never left as blanks. */
export function estimatorTakeaways(state: EstimatorState): EstimatorTakeaways {
  return takeawaysFor(state, bandFor(state), workflowPhrase(state));
}

function maxOptionScore(options: EstimatorOption[]): number {
  return options.reduce((max, option) => Math.max(max, option.score), 0);
}

function answeredPart(options: EstimatorOption[], value: string): { score: number; max: number } | null {
  if (!value || !options.some((option) => option.value === value)) return null;
  return { score: getScore(options, value), max: maxOptionScore(options) };
}

function scoreParts(state: EstimatorState): { score: number; maxPossible: number } {
  const parts = [
    answeredPart(teamSizeOptions, state.teamSize),
    answeredPart(workflowOptions, state.workflowType),
    answeredPart(frequencyOptions, state.frequency),
    answeredPart(ownershipOptions, state.ownership),
    answeredPart(examplesOptions, state.examples),
    answeredPart(impactOptions, state.impact),
    answeredPart(urgencyOptions, state.urgency),
  ];
  let score = 0;
  let maxPossible = 0;
  for (const part of parts) {
    if (!part) continue;
    score += part.score;
    maxPossible += part.max;
  }
  if (state.tools.length > 0) {
    score += Math.min(state.tools.length, 3);
    maxPossible += 3;
  }
  return { score, maxPossible };
}

function bandFor(state: EstimatorState): EstimatorResult["band"] {
  const { score, maxPossible } = scoreParts(state);
  const ratio = maxPossible === 0 ? 0 : score / maxPossible;
  if (ratio >= READY_RATIO && state.frequency !== "occasional" && state.impact !== "low-impact") return "ready";
  if (ratio >= CLOSE_RATIO) return "close";
  return "early";
}

function snapshotCta(work: WorkflowPhrase | null): string {
  if (!work) return "Book a free Snapshot";
  return `Book a Snapshot on your ${work.headline}`;
}

/** Scores a workflow the same way on the homepage check and the full estimator. */
export function calculateEstimatorResult(state: EstimatorState): EstimatorResult {
  const { score } = scoreParts(state);
  const work = workflowPhrase(state);
  if (!canShowVerdict(state)) {
    return {
      score,
      band: null,
      headline: verdictPrompt(state),
      recommendation: "",
      nextStep: "",
      takeaways: { working: "", leak: null, next: "" },
      limitNote: "",
      honesty: null,
    };
  }
  const band = bandFor(state);
  const takeaways = takeawaysFor(state, band, work);
  const shared = {
    score,
    nextStep: snapshotCta(work),
    takeaways,
    limitNote: RESULT_LIMIT,
  };

  if (band === "ready") {
    return {
      ...shared,
      band,
      headline: readyHeadline(work),
      recommendation: readyEcho(state, work),
      honesty: null,
    };
  }

  if (band === "close") {
    return {
      ...shared,
      band,
      headline: closeHeadline(work),
      recommendation: closeEcho(state, work),
      honesty: null,
    };
  }

  return {
    ...shared,
    band,
    headline: earlyHeadline(work),
    recommendation: earlyEcho(state, work),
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
    summary: result.headline,
  };
}
