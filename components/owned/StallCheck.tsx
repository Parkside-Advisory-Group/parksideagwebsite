"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { bookingCta, methodMoves } from "../../lib/content";
import {
  type StallAnswers,
  emptyAnswers,
  runStallCheck,
  stallQuestions,
} from "../../lib/stall-check/engine";
import { LineArrow } from "../LineArrow";

interface StallCheckProps {
  /** Where the check is embedded, for analytics. */
  location: string;
  /** Use h2 for the result title when the check sits under a page h1. */
  headingLevel?: "h2" | "h3";
}

/** The free Stall Check. Six taps, a result, one first move. Nothing leaves the browser. */
export function StallCheck({ location, headingLevel = "h2" }: StallCheckProps) {
  const [answers, setAnswers] = useState<StallAnswers>(emptyAnswers);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const promptRef = useRef<HTMLLegendElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);
  const total = stallQuestions.length;
  const question = stallQuestions[step];
  const result = useMemo(() => (done ? runStallCheck(answers) : null), [answers, done]);
  const Title = headingLevel;

  useEffect(() => {
    if (!touched.current) return;
    if (done) resultRef.current?.focus();
    else promptRef.current?.focus();
  }, [done, step]);

  function choose(value: string) {
    touched.current = true;
    const next = { ...answers, [question.key]: value };
    setAnswers(next);
    if (step === 0) track("stall_check_start", { location });
    if (step < total - 1) {
      setStep(step + 1);
      return;
    }
    const scored = runStallCheck(next);
    track("stall_check_result", { location, step: scored.step, rung: scored.rung, readiness: scored.readiness });
    setDone(true);
  }

  function back() {
    touched.current = true;
    if (done) {
      setDone(false);
      return;
    }
    setStep(Math.max(0, step - 1));
  }

  function restart() {
    touched.current = true;
    setAnswers(emptyAnswers);
    setStep(0);
    setDone(false);
  }

  const progress = done ? 100 : Math.round((step / total) * 100);

  return (
    <div className="px-check" data-state={done ? "result" : "asking"}>
      <div className="px-check-top">
        <span className="px-check-tag">Stall Check</span>
        <span className="px-check-count" aria-live="polite">
          {done ? "Your result" : `${step + 1} of ${total}`}
        </span>
      </div>
      <div className="px-check-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress / 100})` }} />
      </div>

      {!done && (
        <fieldset className="px-check-q" key={question.key}>
          <legend ref={promptRef} tabIndex={-1}>
            {question.prompt}
          </legend>
          <div className="px-check-options">
            {question.options.map((option) => (
              <button
                key={option.value}
                type="button"
                className="px-option"
                aria-pressed={answers[question.key] === option.value}
                onClick={() => choose(option.value)}
              >
                <span>{option.label}</span>
                <span className="px-option-arrow" aria-hidden="true">
                  <LineArrow />
                </span>
              </button>
            ))}
          </div>
          <div className="px-check-foot">
            {step > 0 ? (
              <button type="button" className="px-text-button" onClick={back}>
                Back
              </button>
            ) : (
              <span>No sign-up. About two minutes.</span>
            )}
          </div>
        </fieldset>
      )}

      {done && result && (
        <div className="px-result">
          <ol className="px-result-steps" aria-label="Where your work stalls in the method">
            {methodMoves.map((move) => (
              <li key={move.id} data-active={move.id === result.step} aria-current={move.id === result.step ? "step" : undefined}>
                {move.name}
              </li>
            ))}
          </ol>
          <p className="px-result-kicker">It stalls at {result.stepName}.</p>
          <Title ref={resultRef} tabIndex={-1} className="px-result-title">
            {result.headline}
          </Title>
          <div className="px-result-move">
            <span>Your first move</span>
            <p>{result.firstMove}</p>
          </div>
          <div className="px-result-meta">
            <div>
              <span>Ready for a first fix</span>
              <strong>{result.readiness}%</strong>
            </div>
            <div>
              <span>Where we&apos;d start</span>
              <p>{result.rungLine}</p>
            </div>
          </div>
          <div className="px-result-actions">
            <Link
              className="px-button"
              href={result.intakeHref}
              onClick={() => track("stall_check_book_click", { location, step: result.step, rung: result.rung })}
            >
              {bookingCta} <LineArrow />
            </Link>
            <button type="button" className="px-text-button" onClick={restart}>
              Start over
            </button>
            <button type="button" className="px-text-button" onClick={back}>
              Change last answer
            </button>
          </div>
          <p className="px-result-note">No sign-up. We count which results people see, not who sees them. Your answers reach us only if you book.</p>
        </div>
      )}
    </div>
  );
}
