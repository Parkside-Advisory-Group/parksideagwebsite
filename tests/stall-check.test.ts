import assert from "node:assert/strict";
import test from "node:test";
import { emptyAnswers, isComplete, readStallContext, runStallCheck, stallQuestions, type StallAnswers } from "../lib/stall-check/engine";

const base: StallAnswers = {
  workflow: "estimate-follow-up",
  frequency: "daily",
  owner: "clear-owner",
  chase: "list",
  review: "sometimes",
  cost: "high-impact",
};

test("the Stall Check needs every answer and uses no network or model", () => {
  assert.equal(isComplete(emptyAnswers), false);
  assert.equal(isComplete(base), true);
  assert.equal(isComplete({ ...base, cost: "bogus" }), false);
  assert.ok(stallQuestions.length >= 5 && stallQuestions.length <= 7);
});

test("the stall lands on the first broken move, in method order", () => {
  assert.equal(runStallCheck({ ...base, workflow: "broad-ai" }).step, "spot");
  assert.equal(runStallCheck({ ...base, owner: "no-owner" }).step, "own");
  assert.equal(runStallCheck({ ...base, owner: "shared-owner", chase: "memory" }).step, "own");
  assert.equal(runStallCheck({ ...base, chase: "memory" }).step, "chase");
  assert.equal(runStallCheck(base).step, "check");
});

test("the starting rung is honest about low stakes", () => {
  assert.equal(runStallCheck({ ...base, frequency: "occasional", cost: "low-impact" }).rung, "not-yet");
  assert.equal(runStallCheck({ ...base, workflow: "broad-ai" }).rung, "blueprint");
  assert.equal(runStallCheck({ ...base, owner: "no-owner" }).rung, "first-workflow");
  assert.equal(runStallCheck({ ...base, chase: "automatic", review: "weekly" }).rung, "keep-running");
});

test("the result carries one first move and an intake link built from answers, not a score", () => {
  const result = runStallCheck({ ...base, owner: "no-owner" });
  assert.match(result.firstMove, /open estimate/);
  assert.ok(result.readiness >= 0 && result.readiness <= 100);
  assert.match(result.intakeHref, /^\/intake\?source=stall-check/);
  assert.equal(/score=|readiness=/.test(result.intakeHref), false);
  const params = new URL(result.intakeHref, "https://example.com").searchParams;
  const context = readStallContext(params);
  assert.equal(context?.result.step, "own");
  params.set("owner", "<script>");
  assert.equal(readStallContext(params), null);
});
