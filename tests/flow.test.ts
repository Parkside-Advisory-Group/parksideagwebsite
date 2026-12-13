import assert from "node:assert/strict";
import test from "node:test";
import { countFlow, createFlow, giveOwner, setMethod, stepFlow } from "../lib/flow/sim";

function run(state: ReturnType<typeof createFlow>, seconds: number) {
  for (let t = 0; t < seconds; t += 0.05) stepFlow(state, 0.05);
}

test("with the method on, waste is cut, work closes and nothing goes quiet", () => {
  const flow = createFlow(true, 11);
  run(flow, 60);
  const counts = countFlow(flow);
  assert.ok(counts.closed > 5, `closed ${counts.closed}`);
  assert.ok(counts.stepsCut > 5, `cut ${counts.stepsCut}`);
  assert.equal(counts.quiet, 0);
  assert.equal(counts.stalled, 0);
});

test("with the method off, nothing is cut, work stalls and some goes quiet", () => {
  const flow = createFlow(false, 11);
  run(flow, 60);
  const counts = countFlow(flow);
  assert.equal(counts.stepsCut, 0);
  assert.ok(counts.quiet + counts.stalled > 3, `quiet ${counts.quiet} stalled ${counts.stalled}`);
});

test("fixing a job or turning the method on rescues stalls", () => {
  const flow = createFlow(false, 3);
  run(flow, 25);
  const before = countFlow(flow).stalled;
  if (before > 0) {
    assert.ok(giveOwner(flow));
    assert.equal(countFlow(flow).stalled, before - 1);
  }
  setMethod(flow, true);
  assert.equal(countFlow(flow).stalled, 0);
  assert.ok(flow.events.length <= 6);
  assert.match(flow.events[0].text, /Method on/);
});

test("cut steps fade off the board", () => {
  const flow = createFlow(true, 5);
  run(flow, 40);
  assert.ok(flow.cuts.every((cut) => cut.age < 2.4));
});
