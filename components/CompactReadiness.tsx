"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
  {
    key: "workflowType",
    legend: "Where does it stall?",
    options: workflowOptions,
  },
  {
    key: "frequency",
    legend: "How often does it happen?",
    options: frequencyOptions,
  },
  {
    key: "ownership",
    legend: "Who owns the next step today?",
    options: ownershipOptions,
  },
  {
    key: "impact",
    legend: "What does the stall cost?",
    options: impactOptions,
  },
];

export function CompactReadiness() {
  const [state, setState] = useState<EstimatorState>(initialEstimatorState);
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[step];
  const result = useMemo(() => calculateEstimatorResult(state), [state]);

  function choose(value: string): void {
    const nextState = { ...state, [question.key]: value };
    setState(nextState);
    if (step < questions.length - 1) {
      setStep(step + 1);
      return;
    }
    setFinished(true);
    const scored = calculateEstimatorResult(nextState);
    track("opportunity_estimator_result_view", {
      band: scored.band,
      score: scored.score,
      workflowType: nextState.workflowType || "unset",
      location: "home_compact",
    });
  }

  function back(): void {
    if (finished) {
      setFinished(false);
      return;
    }
    setStep((current) => Math.max(0, current - 1));
  }

  return (
    <div className="readiness">
      <div className="readiness-progress" aria-hidden="true">
        {questions.map((item, index) => (
          <span key={item.key} className={index <= step || finished ? "is-on" : undefined} />
        ))}
      </div>
      {finished ? (
        <div className="readiness-result" aria-live="polite">
          <h3>{result.headline}</h3>
          <p>{result.recommendation}</p>
          <ul className="readiness-takeaways">
            <li>{result.takeaways.working}</li>
            {result.takeaways.leak ? <li>{result.takeaways.leak}</li> : null}
            <li>{result.takeaways.next}</li>
          </ul>
          {result.honesty ? <p>{result.honesty}</p> : null}
          <div className="readiness-actions">
            <Link className="btn" href={buildEstimatorHref(state)}>
              See the full check
            </Link>
            <Link className="btn ghost" href={buildIntakeHref(state)}>
              {primaryCta}
            </Link>
          </div>
          <button className="readiness-back" type="button" onClick={back}>
            Revise an answer
          </button>
        </div>
      ) : (
        <fieldset className="readiness-question">
          <legend>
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
