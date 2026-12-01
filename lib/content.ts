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

export const primaryCta = "Book a free Snapshot";
export const heroCta = "Book a free Snapshot with Anthony";
export const secondaryCta = "See an example";
export const tertiaryCta = "Where work stalls";

export const contactEmail = "info@parksideag.com";

/** Homepage hero. Edit this string to change the first line. */
export const heroHeadline = "Most work isn't lost. It stalls.";

export const SECURITY_CHECK_FEE_USD = 500;
export const BLUEPRINT_FEE_USD = 1500;

/** Shown beside the intake submit button and again after a request is sent. */
export const intakeReplyWindow = "Anthony replies within 2 business days.";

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

export const securityCheckTerms =
  "About two weeks. Three short sessions. $500 is credited to a Blueprint signed within 30 days.";

export const blueprintTerms = "About 30 days. Two sessions.";

export const offers: Offer[] = [
  {
    id: "snapshot",
    name: "Snapshot",
    feeLabel: "Free",
    href: "/intake",
    summary: "One workflow. Where it stalls. What to do first.",
    bestFor: "Before you spend a dollar.",
    outcomes: ["Where work stalls", "What to do first", "What to leave alone"]
  },
  {
    id: "security-check",
    name: "Security Check",
    feeLabel: "$500",
    href: "/security-check",
    summary: "Who has access, where your data lives, and where AI is already in use.",
    bestFor: "Before you connect AI to customer data.",
    outcomes: securityCheckDeliverables
  },
  {
    id: "blueprint",
    name: "Blueprint",
    feeLabel: "$1,500",
    href: "/blueprint",
    summary: "A written plan for one workflow: who owns each step, what to build, where a person decides.",
    bestFor: "When you're ready to pick what to build.",
    outcomes: ["Owners and next steps", "What to build first", "Where a person decides"]
  },
  {
    id: "build",
    name: "Build",
    feeLabel: "Quoted after the Blueprint",
    href: "/services#build",
    summary: "We build it inside the tools you already use, and stay to keep it running.",
    bestFor: "A team with a Blueprint in hand.",
    outcomes: ["The system, in use", "A person in control", "Support after launch"]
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
