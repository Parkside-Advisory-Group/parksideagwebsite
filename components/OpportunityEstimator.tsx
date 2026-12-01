"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { track } from "@vercel/analytics";
import { BookingLink } from "./BookingLink";
import {
  STRONG_STARTING_SCORE,
  type EstimatorOption,
  type EstimatorState,
  buildIntakeHref,
  calculateEstimatorResult,
  estimatorStateFromParams,
  estimatorStateHasAnswers,
  examplesOptions,
  frequencyOptions,
  impactOptions,
  initialEstimatorState,
  ownershipOptions,
  teamSizeOptions,
  toolOptions,
  urgencyOptions,
  workflowOptions,
} from "../lib/opportunity/estimator";

function EstimatorSection({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="estimator-section">
      <h2>{title}</h2>
      <div className="estimator-section-fields">{children}</div>
    </section>
  );
}

function RadioGroup({
  label,
  name,
  options,
  value,
  onChange,
  columns,
  fieldsetRef,
}: Readonly<{
  label: string;
  name: string;
  options: EstimatorOption[];
  value: string;
  onChange: (value: string) => void;
  columns: "pair" | "stack";
  fieldsetRef?: Ref<HTMLFieldSetElement>;
}>) {
  return (
    <fieldset className="estimator-fieldset" ref={fieldsetRef} tabIndex={fieldsetRef ? -1 : undefined}>
      <legend>{label}</legend>
      <div className={`option-grid ${columns}`}>
        {options.map((option) => (
          <label className="option-card" key={option.value}>
            <input
              checked={value === option.value}
              name={name}
              type="radio"
              value={option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function OpportunityEstimator() {
  const [state, setState] = useState<EstimatorState>(initialEstimatorState);
  const [carriedAnswers, setCarriedAnswers] = useState(false);
  const [hasViewedResult, setHasViewedResult] = useState(false);
  const [statusLine, setStatusLine] = useState("");
  const [focusToken, setFocusToken] = useState(0);
  const result = useMemo(() => calculateEstimatorResult(state), [state]);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const firstFieldset = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    const carried = estimatorStateFromParams(new URLSearchParams(window.location.search));
    if (!estimatorStateHasAnswers(carried)) return;
    const frame = requestAnimationFrame(() => {
      setState(carried);
      setCarriedAnswers(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (focusToken === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultHeading.current?.focus();
    resultHeading.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  }, [focusToken]);

  function updateField<T extends keyof EstimatorState>(field: T, value: EstimatorState[T]): void {
    setState((currentState) => ({ ...currentState, [field]: value }));
  }

  function toggleTool(tool: string): void {
    setState((currentState) => ({
      ...currentState,
      tools: currentState.tools.includes(tool)
        ? currentState.tools.filter((currentTool) => currentTool !== tool)
        : [...currentState.tools, tool],
    }));
  }

  function viewResult(): void {
    setHasViewedResult(true);
    setFocusToken((current) => current + 1);
    setStatusLine(result.band ? "Your result is ready." : result.headline);
    track("opportunity_estimator_result_view", {
      band: result.band ?? "incomplete",
      score: result.score,
      workflowType: state.workflowType || "unset",
      location: "full_estimator",
    });
    if (result.band) {
      track("estimator_result", {
        band: result.band,
        score: result.score,
        workflowType: state.workflowType || "unset",
        location: "full_estimator",
      });
    }
  }

  function changeAnswer(): void {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    firstFieldset.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    firstFieldset.current?.focus();
  }

  return (
    <div className="estimator-shell">
      <p className="visually-hidden" aria-live="polite">
        {statusLine}
      </p>
      <form className="estimator-form" aria-label="Parkside opportunity estimator">
        {carriedAnswers ? <p className="estimator-carried">Some answers are filled in. Finish the rest.</p> : null}
        <EstimatorSection title="The work">
          <RadioGroup
            fieldsetRef={firstFieldset}
            label="How many people?"
            name="team-size"
            options={teamSizeOptions}
            value={state.teamSize}
            columns="pair"
            onChange={(value) => updateField("teamSize", value)}
          />
          <RadioGroup
            label="Where does it stall?"
            name="workflow-type"
            options={workflowOptions}
            value={state.workflowType}
            columns="stack"
            onChange={(value) => updateField("workflowType", value)}
          />
          <RadioGroup
            label="How often?"
            name="frequency"
            options={frequencyOptions}
            value={state.frequency}
            columns="pair"
            onChange={(value) => updateField("frequency", value)}
          />
          <fieldset className="estimator-fieldset">
            <legend>Where does the work live?</legend>
            <div className="option-grid pair checkbox-grid">
              {toolOptions.map((tool) => (
                <label className="option-card" key={tool}>
                  <input checked={state.tools.includes(tool)} type="checkbox" onChange={() => toggleTool(tool)} />
                  <span>{tool}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </EstimatorSection>

        <EstimatorSection title="Who owns it">
          <RadioGroup
            label="Who owns the next step?"
            name="ownership"
            options={ownershipOptions}
            value={state.ownership}
            columns="pair"
            onChange={(value) => updateField("ownership", value)}
          />
          <RadioGroup
            label="Do you have a recent example?"
            name="examples"
            options={examplesOptions}
            value={state.examples}
            columns="pair"
            onChange={(value) => updateField("examples", value)}
          />
        </EstimatorSection>

        <EstimatorSection title="What it costs">
          <RadioGroup
            label="What does the stall cost?"
            name="impact"
            options={impactOptions}
            value={state.impact}
            columns="stack"
            onChange={(value) => updateField("impact", value)}
          />
          <RadioGroup
            label="How soon?"
            name="urgency"
            options={urgencyOptions}
            value={state.urgency}
            columns="pair"
            onChange={(value) => updateField("urgency", value)}
          />
        </EstimatorSection>

        <button className="btn" type="button" onClick={viewResult}>
          See the next step
        </button>
        <p className="estimator-privacy">
          Nothing here is saved unless you send it. We count which results people see, not who sees them.
        </p>
      </form>

      <aside className="estimator-result">
        {hasViewedResult ? (
          <>
            <h2 ref={resultHeading} tabIndex={-1}>
              {result.headline}
            </h2>
            {result.band ? (
              <>
            <p>{result.recommendation}</p>
            <ul className="estimator-takeaways">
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
            <p className="estimator-disclaimer">{result.limitNote}</p>
            <div className="button-row">
              <Link className="btn" href={buildIntakeHref(state)}>
                {result.nextStep}
              </Link>
              <button className="btn ghost" type="button" onClick={changeAnswer}>
                Change an answer
              </button>
              {result.score >= STRONG_STARTING_SCORE ? <BookingLink className="btn ghost" /> : null}
            </div>
              </>
            ) : null}
          </>
        ) : (
          <div className="estimator-placeholder">
            <h2>A few questions.</h2>
            <p>Then see what is working, where time leaks, and the one next step.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
