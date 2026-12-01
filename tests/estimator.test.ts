import assert from "node:assert/strict";
import test from "node:test";

import { getBookingUrl } from "../lib/booking";
import {
  ESTIMATOR_MAX_SCORE,
  buildEstimatorHref,
  buildIntakeHref,
  calculateEstimatorResult,
  examplesOptions,
  frequencyOptions,
  impactOptions,
  initialEstimatorState,
  ownershipOptions,
  readEstimatorContext,
  teamSizeOptions,
  toolOptions,
  urgencyOptions,
  workflowOptions,
  type EstimatorState,
} from "../lib/opportunity/estimator";

const strongState = {
  ...initialEstimatorState,
  teamSize: "76-plus",
  workflowType: "estimate-follow-up",
  frequency: "daily-multiple",
  tools: ["Email", "Spreadsheets", "CRM"],
  ownership: "clear-owner",
  examples: "examples-ready",
  impact: "high-impact",
  urgency: "this-quarter",
};

test("calculateEstimatorResult echoes the visitor's answers", () => {
  const ready = calculateEstimatorResult(strongState);
  assert.equal(ready.score, ESTIMATOR_MAX_SCORE);
  assert.equal(ready.band, "ready");
  assert.equal(ready.headline, "Your estimate follow-up is ready to fix.");
  assert.equal(
    ready.recommendation,
    "It happens several times a day, one person owns the next step, and when it slips it costs you jobs and slow replies.",
  );
  assert.equal(ready.nextStep, "Book a Snapshot on your estimate follow-up");
  assert.equal(ready.takeaways.working, "You have an owner and a recent example. That's most of the work.");
  assert.match(ready.takeaways.leak ?? "", /email and spreadsheets/);
  assert.equal(ready.honesty, null);

  const echoed = calculateEstimatorResult({
    ...initialEstimatorState,
    workflowType: "estimate-follow-up",
    frequency: "daily",
    teamSize: "1-5",
    tools: ["Email", "Spreadsheets"],
    ownership: "clear-owner",
    examples: "examples-ready",
    impact: "high-impact",
  });
  assert.equal(echoed.headline, "Your estimate follow-up is ready to fix.");
  assert.equal(
    echoed.recommendation,
    "It happens every day, one person owns the next step, and when it slips it costs you jobs and slow replies.",
  );
  assert.equal(
    echoed.takeaways.leak,
    "The gap between email and spreadsheets, where a job sits until someone remembers it.",
  );

  const compactReady = calculateEstimatorResult({
    ...initialEstimatorState,
    workflowType: "estimate-follow-up",
    frequency: "daily",
    ownership: "clear-owner",
    impact: "high-impact",
  });
  assert.equal(compactReady.band, "ready");

  const compactWeekly = calculateEstimatorResult({
    ...initialEstimatorState,
    workflowType: "lead-intake",
    frequency: "weekly",
    ownership: "clear-owner",
    impact: "high-impact",
  });
  assert.notEqual(compactWeekly.band, "early");

  const close = calculateEstimatorResult({
    ...initialEstimatorState,
    workflowType: "estimate-follow-up",
    frequency: "weekly",
    ownership: "shared-owner",
    examples: "examples-scattered",
    impact: "high-impact",
    urgency: "this-quarter",
    tools: ["Email"],
    teamSize: "6-20",
  });
  assert.equal(close.band, "close");
  assert.equal(close.headline, "Your estimate follow-up is close. One thing is loose.");
  assert.match(close.recommendation, /a few people share the next step, so it waits for whoever sees it first/);
  assert.equal(close.takeaways.leak, "Shared work waits. Everyone assumes someone else has it.");
  assert.match(close.takeaways.next, /on estimate follow-up/);

  const early = calculateEstimatorResult({
    ...initialEstimatorState,
    workflowType: "broad-ai",
    frequency: "occasional",
    ownership: "no-owner",
    impact: "low-impact",
  });
  assert.equal(early.band, "early");
  assert.equal(early.headline, "Start with one workflow.");
  assert.match(early.recommendation, /haven't picked a workflow/);
  assert.equal(early.takeaways.leak, "No one owns the next step, so nothing triggers it.");
  assert.match(early.honesty ?? "", /may not need outside help/);
  assert.doesNotMatch(`${early.headline} ${early.recommendation} ${early.takeaways.next}`, /\{|undefined|null/);

  const unnamed = calculateEstimatorResult(initialEstimatorState);
  assert.equal(unnamed.band, null);
  assert.equal(unnamed.headline, "Answer 3 more to see your result.");
  assert.equal(unnamed.nextStep, "");
  assert.equal(unnamed.takeaways.leak, null);
});

test("a single workflow answer does not show a band", () => {
  const result = calculateEstimatorResult({
    ...initialEstimatorState,
    workflowType: "estimate-follow-up",
  });
  assert.equal(result.band, null);
  assert.equal(result.headline, "Answer 2 more to see your result.");
  assert.equal(result.recommendation, "");
});

test("slip pronouns agree with the workflow across the answer matrix", () => {
  const workflows = workflowOptions.map((option) => option.value);
  const frequencies = frequencyOptions.map((option) => option.value);
  const owners = ownershipOptions.map((option) => option.value);
  const impacts = impactOptions.map((option) => option.value);
  for (const workflowType of workflows) {
    for (const frequency of frequencies) {
      for (const ownership of owners) {
        for (const impact of impacts) {
          const result = calculateEstimatorResult({
            ...initialEstimatorState,
            workflowType,
            frequency,
            ownership,
            impact,
          });
          const text = `${result.headline} ${result.recommendation} ${result.takeaways.next}`;
          assert.doesNotMatch(text, /They[^.]{0,80}it slips/);
          assert.doesNotMatch(text, /It[^.]{0,80}they slip/);
        }
      }
    }
  }
});

test("result copy stays grammatical across the answer matrix", () => {
  const workflows = ["", ...workflowOptions.map((option) => option.value)];
  const frequencies = ["", ...frequencyOptions.map((option) => option.value)];
  const owners = ["", ...ownershipOptions.map((option) => option.value)];
  const impacts = ["", ...impactOptions.map((option) => option.value)];
  const extras: EstimatorState[] = [
    initialEstimatorState,
    {
      ...initialEstimatorState,
      teamSize: teamSizeOptions[0].value,
      tools: toolOptions.slice(0, 2),
      examples: examplesOptions[0].value,
      urgency: urgencyOptions[0].value,
    },
  ];
  const broken = /\b(Missed calls|Reports|Handoffs|Customer updates|They) happens\b|costs you mostly|undefined|\{|\}| {2}|Four questions/;

  for (const workflowType of workflows) {
    for (const frequency of frequencies) {
      for (const ownership of owners) {
        for (const impact of impacts) {
          for (const extra of extras) {
            const result = calculateEstimatorResult({
              ...extra,
              workflowType,
              frequency,
              ownership,
              impact,
            });
            const lines = [
              result.headline,
              result.recommendation,
              result.takeaways.working,
              result.takeaways.leak ?? "",
              result.takeaways.next,
              result.limitNote,
            ];
            for (const line of lines) assert.doesNotMatch(line, broken, line);
            if (frequency === "occasional" || impact === "low-impact") {
              assert.notEqual(result.band, "ready");
            }
          }
        }
      }
    }
  }
});

test("estimator links carry whitelisted answers into intake", () => {
  const href = buildIntakeHref(strongState);
  const params = new URLSearchParams(href.split("?")[1]);
  const context = readEstimatorContext(params);

  assert.equal(context?.result.band, "ready");
  assert.equal(context?.result.score, 23);
  assert.match(context?.summary ?? "", /estimate follow-up/i);
  assert.doesNotMatch(context?.summary ?? "", /\d+ of \d+/);
  assert.equal(buildEstimatorHref(strongState).startsWith("/opportunity-estimator?"), true);
});

test("readEstimatorContext ignores tampered scores and unknown values", () => {
  const params = new URLSearchParams({
    source: "opportunity-estimator",
    workflow: "not-a-workflow",
    score: "23",
    band: "Strong starting point",
  });

  assert.equal(readEstimatorContext(params), null);
});

test("getBookingUrl accepts only http(s) links", () => {
  const previous = process.env.NEXT_PUBLIC_BOOKING_URL;
  process.env.NEXT_PUBLIC_BOOKING_URL = "https://cal.com/parkside/20-min";
  assert.equal(getBookingUrl(), "https://cal.com/parkside/20-min");

  process.env.NEXT_PUBLIC_BOOKING_URL = "javascript:alert(1)";
  assert.equal(getBookingUrl(), null);

  process.env.NEXT_PUBLIC_BOOKING_URL = "";
  assert.equal(getBookingUrl(), null);

  if (previous === undefined) delete process.env.NEXT_PUBLIC_BOOKING_URL;
  else process.env.NEXT_PUBLIC_BOOKING_URL = previous;
});
