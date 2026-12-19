export interface Offer {
  id: string;
  name: string;
  summary: string;
  bestFor: string;
  outcomes: string[];
  feeLabel: string;
  href: string;
}

export const goodFit = [
  "Work that repeats every week",
  "Someone who can own the fix",
  "One recent job we can look at",
];

export const notYet = [
  "You want a strategy deck, not a fix",
  "No one can own the change",
  "You'd need to send passwords (please don't)",
];

export interface UseCase {
  title: string;
  category: string;
  description: string;
  signals: string[];
}

export const primaryCta = "Start the free Stall Check";
export const heroCta = "Start the free Stall Check";
export const secondaryCta = "See the method";
export const tertiaryCta = "Where work stalls";
export const bookingCta = "Book a 20-minute call";

export const contactEmail = "info@parksideag.com";

/** Homepage hero. Edit this string to change the first line. */
export const heroHeadline = "Most work isn't lost. It stalls.";
export const heroSubhead = "Find where yours does. Free, in two minutes.";

/** Offer ladder (Dec 9, 2026; Blueprint re-priced as the mapping engagement, Dec 12, 2026). Ranges are published; scope is fixed in writing before you pay. */
export const SECURITY_CHECK_FEE_USD = 0;
export const BLUEPRINT_FEE_RANGE_USD = [1500, 3000] as const;
export const FIRST_WORKFLOW_FEE_RANGE_USD = [4000, 8000] as const;
export const KEEP_RUNNING_MONTHLY_RANGE_USD = [1000, 2500] as const;
export const DONE_FOR_YOU_RANGE_USD = [15000, 40000] as const;
export const FIRST_WORKFLOW_DAYS = 30;
export const NEW_WORKFLOW_EVERY_DAYS = 60;
export const DONE_FOR_YOU_TERM_DAYS = 90;

/** Formats a whole-dollar range, e.g. "$1,500–$3,000". */
export function formatUsdRange([low, high]: readonly [number, number]): string {
  const usd = (value: number) =>
    value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return `${usd(low)}–${usd(high)}`;
}

/** Shown beside the intake submit button and again after a request is sent. */
export const intakeReplyWindow = "We reply within 2 business days.";

export const securityCheckDisclaimer =
  "The AI-Ready Security Check is a practical operations and risk review. It is not a penetration test, audit, or certification. It is not legal, compliance, or insurance advice, and it does not guarantee against a breach. The client's IT provider or a qualified security firm should carry out any IT changes.";

export const securityCheckAudience = "Owner-led firms that want a clear view of risk.";

export const securityCheckDeliverables = [
  "Systems and vendors",
  "Who has access",
  "Where customer data lives",
  "Where AI is used",
  "What a person still approves",
  "Rules for automation",
  "What to fix first",
];

export const securityCheckTerms = "Free. About two weeks. Three short sessions.";

export const blueprintTerms = "About two weeks. You sign off before anything is built. Credited in full toward First Workflow.";

export interface MethodMove {
  id: "map" | "cut" | "chase" | "check";
  name: string;
  line: string;
  detail: string;
}

/** The Owned Workflow. Four moves, in order: fix the process, then add AI. */
export const methodName = "The Owned Workflow";
export const methodMoves: MethodMove[] = [
  { id: "map", name: "Map", line: "See the work as it runs today.", detail: "Every step. Where it waits." },
  { id: "cut", name: "Cut", line: "Cut the waste. Name an owner.", detail: "You sign off before we build." },
  { id: "chase", name: "Chase", line: "Then AI does the busywork.", detail: "It gathers, drafts and reminds." },
  { id: "check", name: "Check", line: "A person approves what goes out.", detail: "Tested on your past jobs first." },
];

export interface Milestone {
  day: string;
  title: string;
  line: string;
}

/** First Workflow timeline. */
export const firstWorkflowMilestones: Milestone[] = [
  { day: "Day 0–7", title: "Map it", line: "One workflow, as it runs today." },
  { day: "Day 14", title: "Cut and sign off", line: "Waste out. You approve the new map." },
  { day: "Day 30", title: "Running", line: "AI does the busywork. A person approves." },
  { day: "Day 31", title: "The next one", line: "Workflow two can start." },
];

export const guarantee =
  "By day 14 you have both maps and a plan you've signed. If not, we refund the Blueprint.";

export const notForYou = [
  "You want a tool demo, not a fix.",
  "Nobody can own the work.",
  "You want AI to decide without a person.",
];

export const offers: Offer[] = [
  {
    id: "stall-check",
    name: "Stall Check",
    feeLabel: "Free",
    href: "/stall-check",
    summary: "Two minutes. Where your work stalls and the one first move.",
    bestFor: "Before you spend a dollar.",
    outcomes: ["Where work stalls", "Your first move", "Where we'd start"]
  },
  {
    id: "security-check",
    name: "Security Check",
    feeLabel: "Free",
    href: "/security-check",
    summary: "Who has access, where your data lives, and where AI is already in use.",
    bestFor: "Before you connect AI to customer data.",
    outcomes: securityCheckDeliverables
  },
  {
    id: "blueprint",
    name: "Blueprint",
    feeLabel: formatUsdRange(BLUEPRINT_FEE_RANGE_USD),
    href: "/blueprint",
    summary: "One workflow, mapped. Today's version and the fixed one.",
    bestFor: "Before anything gets built.",
    outcomes: ["Today's map", "The fixed map", "Your sign-off"]
  },
  {
    id: "first-workflow",
    name: "First Workflow",
    feeLabel: `${formatUsdRange(FIRST_WORKFLOW_FEE_RANGE_USD)} fixed`,
    href: "/pricing#first-workflow",
    summary: `One workflow, owned and running in ${FIRST_WORKFLOW_DAYS} days.`,
    bestFor: "One stall worth fixing now.",
    outcomes: ["Day-14 plan in writing", `Running by day ${FIRST_WORKFLOW_DAYS}`, "Built in the tools you use"]
  },
  {
    id: "keep-running",
    name: "Keep Running",
    feeLabel: `${formatUsdRange(KEEP_RUNNING_MONTHLY_RANGE_USD)}/mo`,
    href: "/pricing#keep-running",
    summary: `A new workflow every ${NEW_WORKFLOW_EVERY_DAYS} days, plus upkeep.`,
    bestFor: "After the first one works.",
    outcomes: ["Next workflow picked with you", "Upkeep and fixes", "Month to month after 3 months"]
  },
  {
    id: "done-for-you",
    name: "Done-for-you Build",
    feeLabel: `${formatUsdRange(DONE_FOR_YOU_RANGE_USD)} / ${DONE_FOR_YOU_TERM_DAYS} days`,
    href: "/pricing#done-for-you",
    summary: "We build and run several workflows for you.",
    bestFor: "Firms with more than one stall.",
    outcomes: ["Several workflows", "We run them", "Scoped in writing"]
  }
];

export const useCases: UseCase[] = [
  {
    title: "Client intake",
    category: "Front office",
    description: "Every request gets an owner.",
    signals: ["Details get left out", "Replies sit too long", "Nobody knows who should answer"]
  },
  {
    title: "Follow-up",
    category: "Revenue",
    description: "Open estimates stay visible.",
    signals: ["Callbacks get missed", "Estimates go quiet", "No one owns the next call"]
  },
  {
    title: "Reporting",
    category: "Operations",
    description: "One view of open work.",
    signals: ["The same report, rebuilt", "Meetings just to learn the status", "Delays stay hidden"]
  },
  {
    title: "Handoffs",
    category: "Delivery",
    description: "The next person has the context.",
    signals: ["The note never arrives", "The same questions, again", "The job starts late"]
  },
  {
    title: "Drafting",
    category: "Admin",
    description: "A draft. A person sends it.",
    signals: ["Summaries typed by hand", "Updates go out late", "Updates sound different every time"]
  },
  {
    title: "Triage",
    category: "Management",
    description: "The urgent work stays on top.",
    signals: ["Too much in one inbox", "Urgent calls get buried", "Nobody can say what is first"]
  }
];
