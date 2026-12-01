"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { primaryCta } from "../lib/content";
import {
  type EstimatorOption,
  type EstimatorState,
  buildEstimatorHref,
  buildIntakeHref,
  calculateEstimatorResult,
  frequencyOptions,
  impactOptions,
  initialEstimatorState,
  ownershipOptions,
  workflowOptions,
} from "../lib/opportunity/estimator";

interface CompactQuestion {
  key: "workflowType" | "frequency" | "ownership" | "impact";
  legend: string;
  options: EstimatorOption[];
}

const questions: CompactQuestion[] = [
  { key: "workflowType", legend: "Which one sounds like yours?", options: workflowOptions },
  { key: "frequency", legend: "How often does it happen?", options: frequencyOptions },
  { key: "ownership", legend: "Who owns the next step today?", options: ownershipOptions },
  { key: "impact", legend: "What does the stall cost?", options: impactOptions },
];

export function CompactReadiness() {
  const [state, setState] = useState<EstimatorState>(initialEstimatorState);
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[step];
  const result = useMemo(() => calculateEstimatorResult(state), [state]);
  const legendRefs = useRef<Array<HTMLLegendElement | null>>([]);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const skipInitialFocus = useRef(true);

  useEffect(() => {
    if (skipInitialFocus.current) {
      skipInitialFocus.current = false;
      return;
    }
    if (finished) {
      resultRef.current?.focus();
      return;
    }
    legendRefs.current[step]?.focus();
  }, [finished, step]);

  function choose(value: string): void {
    const nextState = { ...state, [question.key]: value };
    setState(nextState);
    if (step < questions.length - 1) {
      setStep(step + 1);
      return;
    }
    setFinished(true);
    const scored = calculateEstimatorResult(nextState);
    if (scored.band) {
      track("opportunity_estimator_result_view", {
        band: scored.band,
        score: scored.score,
        workflowType: nextState.workflowType || "unset",
        location: "home_compact",
      });
      track("estimator_result", {
        band: scored.band,
        score: scored.score,
        workflowType: nextState.workflowType || "unset",
        location: "home_compact",
      });
    }
  }

  function back(): void {
    if (finished) {
      setFinished(false);
      return;
    }
    setStep((current) => Math.max(0, current - 1));
  }

  const early = result.band === "early" || result.band === null;

  return (
    <div className="readiness">
      <p className="visually-hidden" aria-live="polite">
        {finished ? "Your result is ready." : ""}
      </p>
      <div className="readiness-progress" aria-hidden="true">
        {questions.map((item, index) => (
          <span key={item.key} className={index <= step || finished ? "is-on" : undefined} />
        ))}
      </div>
      {finished ? (
        <div className="readiness-result">
          <h3 ref={resultRef} tabIndex={-1}>
            {result.headline}
          </h3>
          <p>{result.recommendation}</p>
          <ul className="readiness-takeaways">
            <li>
              <span>What&apos;s working</span>
              {result.takeaways.working}
            </li>
            {result.takeaways.leak ? (
              <li>
                <span>Where it slips</span>
                {result.takeaways.leak}
              </li>
            ) : null}
            <li>
              <span>Do this next</span>
              {result.takeaways.next}
            </li>
          </ul>
          {result.honesty ? <p>{result.honesty}</p> : null}
          <div className="readiness-actions">
            {early ? (
              <>
                <Link className="btn" href={buildEstimatorHref(state)}>
                  Get the full estimate (4 more questions)
                </Link>
                <Link className="btn ghost" href={buildIntakeHref(state)}>
                  {primaryCta}
                </Link>
              </>
            ) : (
              <>
                <Link className="btn" href={buildIntakeHref(state)}>
                  {result.nextStep}
                </Link>
                <Link className="btn ghost" href={buildEstimatorHref(state)}>
                  Get the full estimate (4 more questions)
                </Link>
              </>
            )}
          </div>
          <button className="readiness-back" type="button" onClick={back}>
            Revise an answer
          </button>
        </div>
      ) : (
        <fieldset className="readiness-question">
          <legend ref={(node) => { legendRefs.current[step] = node; }} tabIndex={-1}>
            <span>
              {step + 1} of {questions.length}
            </span>
            {question.legend}
          </legend>
          <div className="readiness-options">
            {question.options.map((option) => (
              <button key={option.value} type="button" onClick={() => choose(option.value)}>
                {option.label}
              </button>
            ))}
          </div>
          <p className="estimator-privacy">Nothing here is saved unless you send it. We count which results people see, not who sees them.</p>
          {step > 0 ? (
            <button className="readiness-back" type="button" onClick={back}>
              Back
            </button>
          ) : null}
        </fieldset>
      )}
    </div>
  );
}
