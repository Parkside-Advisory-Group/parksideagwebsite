import assert from "node:assert/strict";
import test from "node:test";
import {
  heroHeadline,
  intakeReplyWindow,
  methodMoves,
  offers,
  primaryCta,
  securityCheckDisclaimer
} from "../lib/content";

const disclaimer =
  "The AI-Ready Security Check is a practical operations and risk review. It is not a penetration test, audit, or certification. It is not legal, compliance, or insurance advice, and it does not guarantee against a breach. The client's IT provider or a qualified security firm should carry out any IT changes.";

test("the offer ladder keeps the approved names, fees, method, and security disclaimer", () => {
  assert.equal(heroHeadline, "Most work isn't lost. It stalls.");
  assert.equal(primaryCta, "Start the free Stall Check");
  assert.deepEqual(
    offers.map((offer) => offer.name),
    ["Stall Check", "Security Check", "Blueprint", "First Workflow", "Keep Running", "Done-for-you Build"]
  );
  assert.deepEqual(
    offers.map((offer) => offer.feeLabel),
    ["Free", "Free", "$1,500–$3,000", "$4,000–$8,000 fixed", "$1,000–$2,500/mo", "$15,000–$40,000 / 90 days"]
  );
  assert.deepEqual(methodMoves.map((move) => move.name), ["Map", "Cut", "Chase", "Check"]);
  assert.equal(securityCheckDisclaimer, disclaimer);
  assert.equal(intakeReplyWindow, "We reply within 2 business days.");
});
