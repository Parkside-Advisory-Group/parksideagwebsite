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
  leak: string;
  next: string;
}

export interface EstimatorResult {
  score: number;
  band: "ready" | "close" | "early";
  headline: string;
  recommendation: string;
  nextStep: string;
  takeaways: EstimatorTakeaways;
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

/** Three lines for the owner: what is working, where time leaks, and the one next step. */
export function estimatorTakeaways(state: EstimatorState): EstimatorTakeaways {
  const namedWork = state.workflowType !== "" && state.workflowType !== "broad-ai";
  const repeats = state.frequency !== "" && state.frequency !== "occasional";

  const working = state.ownership === "clear-owner"
    ? "Someone owns the next step."
    : repeats
      ? "The work repeats."
      : namedWork
        ? "You named the work."
        : state.tools.length > 0
          ? "The work already has a home."
          : "You can see the stall.";

  const leak = state.ownership === "no-owner"
    ? "The next step has no owner."
    : state.ownership === "shared-owner"
      ? "More than one person owns it."
      : state.workflowType === "broad-ai"
        ? "No single workflow is named."
        : state.frequency === "occasional"
          ? "It does not repeat often."
          : state.examples === "no-examples"
            ? "There is no recent example."
            : state.examples === "examples-scattered"
              ? "The examples are hard to find."
              : state.impact === "low-impact"
                ? "The cost is still small."
                : "Time leaks between steps.";

  const next = state.ownership === "no-owner" || state.ownership === "shared-owner"
    ? "Name one person."
    : !namedWork
      ? "Pick one workflow."
      : state.examples === "no-examples"
        ? "Pull one recent example."
        : "Bring one recent job.";

  return { working, leak, next };
}

/** Scores a workflow the same way on the homepage check and the full estimator. */
export function calculateEstimatorResult(state: EstimatorState): EstimatorResult {
  const score =
    getScore(teamSizeOptions, state.teamSize) +
    getScore(workflowOptions, state.workflowType) +
    getScore(frequencyOptions, state.frequency) +
    Math.min(state.tools.length, 3) +
    getScore(ownershipOptions, state.ownership) +
    getScore(examplesOptions, state.examples) +
    getScore(impactOptions, state.impact) +
    getScore(urgencyOptions, state.urgency);

  const takeaways = estimatorTakeaways(state);
  const nextStep = "Book a free Snapshot";

  if (score >= STRONG_STARTING_SCORE) {
    return {
      score,
      band: "ready",
      headline: "This work can move.",
      recommendation: "It repeats, and the next step is clear enough to look at.",
      nextStep,
      takeaways,
    };
  }

  if (score >= PROMISING_SCORE) {
    return {
      score,
      band: "close",
      headline: "One thing is loose.",
      recommendation: "The work is real. The next step is not.",
      nextStep,
      takeaways,
    };
  }

  return {
    score,
    band: "early",
    headline: "Start smaller.",
    recommendation: "Pick one workflow that repeats.",
    nextStep,
    takeaways,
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
