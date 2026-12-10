"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { BookingLink } from "./BookingLink";
import { contactEmail, intakeReplyWindow } from "../lib/content";
import { STRONG_STARTING_SCORE, frequencyPhrase, readEstimatorContext } from "../lib/opportunity/estimator";
import { intakeReceivedMessages, readIntakeInterest } from "../lib/schemas/intake.schema";
import { STALL_CHECK_SOURCE, readStallContext } from "../lib/stall-check/engine";

interface IntakeQuery {
  [key: string]: string | string[] | undefined;
}

export interface IntakeIntro {
  eyebrow: string;
  title: string;
  lede: string;
  next: readonly string[];
  disclaimer?: string;
}

interface IntakeFormState {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  website: string;
  industry: string;
  primaryPain: string;
  frequencyOfIssue: string;
  currentProcess: string;
  peopleInvolved: string;
  toolsUsed: string;
  estimatedTimeLost: string;
  estimatedBusinessImpact: string;
  desiredOutcome: string;
  urgency: string;
  permissionToFollowUp: boolean;
}

const initialState: IntakeFormState = {
  name: "",
  email: "",
  phone: "",
  businessName: "",
  website: "",
  industry: "",
  primaryPain: "",
  frequencyOfIssue: "",
  currentProcess: "",
  peopleInvolved: "",
  toolsUsed: "",
  estimatedTimeLost: "",
  estimatedBusinessImpact: "",
  desiredOutcome: "",
  urgency: "",
  permissionToFollowUp: false,
};

type IntakePhase = "idle" | "sending" | "received" | "error";

function querySource(query: IntakeQuery): { get(name: string): string | null } {
  return {
    get(name: string): string | null {
      const value = query[name];
      if (Array.isArray(value)) return value[0] ?? null;
      return value ?? null;
    },
  };
}

export function IntakeAdvisor({ query, intro }: { query: IntakeQuery; intro: IntakeIntro }) {
  const interest = readIntakeInterest(query.interest);
  const estimatorContext = useMemo(() => readEstimatorContext(querySource(query)), [query]);
  const stallContext = useMemo(() => readStallContext(querySource(query)), [query]);
  const [formState, setFormState] = useState<IntakeFormState>(() => ({
    ...initialState,
    toolsUsed: estimatorContext?.state.tools.join(", ") ?? "",
    frequencyOfIssue: estimatorContext
      ? frequencyPhrase(estimatorContext.state.frequency)
      : stallContext?.frequency ?? "",
  }));
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [status, setStatus] = useState("");
  const [phase, setPhase] = useState<IntakePhase>("idle");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const mountedAt = useRef<number>(0);
  const sentHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (phase !== "received") return;
    const heading = sentHeading.current;
    if (!heading) return;
    // The long form leaves the window at the submit button. Put the confirmation
    // under the header and move focus there, without a smooth-scroll animation.
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    root.scrollTop = 0;
    document.body.scrollTop = 0;
    root.style.scrollBehavior = previous;
    heading.focus({ preventScroll: true });
  }, [phase]);

  function updateField<T extends keyof IntakeFormState>(field: T, value: IntakeFormState[T]): void {
    setFormState((currentState) => ({ ...currentState, [field]: value }));
  }

  async function submitIntake(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const source = estimatorContext ? "opportunity-estimator" : stallContext ? STALL_CHECK_SOURCE : "intake";
    track("snapshot_form_submit_attempt", { source });
    setPhase("sending");
    setStatus("");

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formState,
          company_website: companyWebsite,
          elapsedMs: Math.round(performance.now() - mountedAt.current),
          source,
          interest,
          ...(estimatorContext?.state.teamSize ? { teamSize: estimatorContext.state.teamSize } : {}),
          ...(estimatorContext ? { growthContext: estimatorContext.summary } : {}),
          ...(!estimatorContext && stallContext ? { growthContext: stallContext.summary } : {}),
        }),
      });
      const payload: unknown = await response.json();
      if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
        throw new Error("Unexpected intake response");
      }

      if (!response.ok) {
        const errors =
          "errors" in payload && Array.isArray(payload.errors)
            ? payload.errors.filter((error): error is string => typeof error === "string")
            : [];
        track("snapshot_form_submit_error", { source, reason: "api_validation" });
        setPhase("error");
        setStatus(errors.join(" ") || "The intake could not be submitted. Please try again.");
        return;
      }

      track("snapshot_form_submit_success", { source, interest });
      track("intake_submit", { source, interest });
      setPhase("received");
      setStatus(intakeReceivedMessages[interest]);
    } catch {
      track("snapshot_form_submit_error", { source, reason: "network_or_response" });
      setPhase("error");
      setStatus(
        `We could not confirm your request. Your answers are still here. Please try again or email ${contactEmail}.`,
      );
    }
  }

  const sent = phase === "received";

  return (
    <div className={sent ? "container intake-shell is-sent" : "container intake-shell"}>
      {sent ? null : (
        <div>
          <p className="eyebrow">{intro.eyebrow}</p>
          <h1 className="page-title">{intro.title}</h1>
          <p className="lede">{intro.lede}</p>
          {intro.disclaimer ? <p className="security-disclaimer">{intro.disclaimer}</p> : null}
          <div className="intake-proof-panel" aria-label="What happens after submitting the intake">
            <p className="eyebrow">What happens next</p>
            <ul>
              {intro.next.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {sent ? (
        <div className="intake-form" role="status">
          <h2 ref={sentHeading} tabIndex={-1}>
            Sent.
          </h2>
          <p>{status}</p>
          <p>{intakeReplyWindow}</p>
          <Link className="atelier-text-link" href="/">
            Back to home
          </Link>
          {estimatorContext && estimatorContext.result.score >= STRONG_STARTING_SCORE ? (
            <BookingLink className="btn ghost" />
          ) : null}
        </div>
      ) : (
    <form className="intake-form" onSubmit={submitIntake} aria-label="Parkside Intake Advisor">
      <div className="notice">Do not submit passwords or access details.</div>

      {estimatorContext ? (
        <div className="estimator-context" role="status">
          <p>From your estimate: {estimatorContext.result.headline}</p>
          {estimatorContext.result.score >= STRONG_STARTING_SCORE ? <BookingLink className="btn ghost" /> : null}
        </div>
      ) : null}

      {!estimatorContext && stallContext ? (
        <div className="estimator-context" role="status">
          <p>
            From your Stall Check: it stalls at {stallContext.result.stepName}. {stallContext.result.headline}
          </p>
        </div>
      ) : null}

      <div className="intake-honeypot" aria-hidden="true">
        <label htmlFor="company-website">Company website</label>
        <input
          id="company-website"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(event) => setCompanyWebsite(event.target.value)}
        />
      </div>

      <FormSection title="About you" description="Who should we contact?">
        <Field id="name" label="Name" required>
          <input id="name" value={formState.name} onChange={(event) => updateField("name", event.target.value)} required />
        </Field>
        <Field id="email" label="Email" required>
          <input
            id="email"
            type="email"
            value={formState.email}
            onChange={(event) => updateField("email", event.target.value)}
            required
          />
        </Field>
        <Field id="phone" label="Phone (optional)">
          <input id="phone" value={formState.phone} onChange={(event) => updateField("phone", event.target.value)} />
        </Field>
        <Field id="business-name" label="Business name" required>
          <input
            id="business-name"
            value={formState.businessName}
            onChange={(event) => updateField("businessName", event.target.value)}
            required
          />
        </Field>
      </FormSection>

      <FormSection title="The stall" description="One workflow is enough.">
        <Field id="primary-pain" label="What keeps stalling?" required full>
          <textarea
            id="primary-pain"
            value={formState.primaryPain}
            onChange={(event) => updateField("primaryPain", event.target.value)}
            placeholder={
              estimatorContext?.workflowLabel
                ? `${estimatorContext.workflowLabel}: `
                : stallContext
                  ? `${stallContext.result.workflowLabel}: `
                  : undefined
            }
            required
          />
        </Field>
        <Field id="current-process" label="How is it handled today?" required full>
          <textarea
            id="current-process"
            value={formState.currentProcess}
            onChange={(event) => updateField("currentProcess", event.target.value)}
            required
          />
        </Field>
      </FormSection>

      <details
        className="intake-details"
        open={detailsOpen}
        onToggle={(event) => {
          const open = event.currentTarget.open;
          if (open && !detailsOpen) track("snapshot_form_detail_open", { source: estimatorContext ? "opportunity-estimator" : "intake" });
          setDetailsOpen(open);
        }}
      >
        <summary>Add more detail (optional)</summary>
        <FormSection title="More detail" description="Helpful, and not required.">
          <Field id="website" label="Website">
            <input id="website" value={formState.website} onChange={(event) => updateField("website", event.target.value)} />
          </Field>
          <Field id="industry" label="Industry or business type">
            <input id="industry" value={formState.industry} onChange={(event) => updateField("industry", event.target.value)} />
          </Field>
          <Field id="frequency-of-issue" label="How often does this happen?" full>
            <input
              id="frequency-of-issue"
              value={formState.frequencyOfIssue}
              onChange={(event) => updateField("frequencyOfIssue", event.target.value)}
              placeholder="Daily, weekly, during busy season, after every new lead..."
            />
          </Field>
          <Field id="people-involved" label="Who is involved?" full>
            <input
              id="people-involved"
              value={formState.peopleInvolved}
              onChange={(event) => updateField("peopleInvolved", event.target.value)}
            />
          </Field>
          <Field id="tools-used" label="What tools or systems are involved?" full>
            <input
              id="tools-used"
              value={formState.toolsUsed}
              onChange={(event) => updateField("toolsUsed", event.target.value)}
              placeholder="CRM, inbox, calendar, spreadsheets, phone system..."
            />
          </Field>
          <Field id="estimated-time-lost" label="Estimated time lost" full>
            <input
              id="estimated-time-lost"
              value={formState.estimatedTimeLost}
              onChange={(event) => updateField("estimatedTimeLost", event.target.value)}
            />
          </Field>
          <Field id="estimated-business-impact" label="Estimated revenue, customer, delay, or follow-up impact" full>
            <textarea
              id="estimated-business-impact"
              value={formState.estimatedBusinessImpact}
              onChange={(event) => updateField("estimatedBusinessImpact", event.target.value)}
            />
          </Field>
          <Field id="desired-outcome" label="What would a better outcome look like?" full>
            <textarea
              id="desired-outcome"
              value={formState.desiredOutcome}
              onChange={(event) => updateField("desiredOutcome", event.target.value)}
            />
          </Field>
          <Field id="urgency" label="Timeline or urgency" full>
            <input id="urgency" value={formState.urgency} onChange={(event) => updateField("urgency", event.target.value)} />
          </Field>
        </FormSection>
      </details>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={formState.permissionToFollowUp}
          onChange={(event) => updateField("permissionToFollowUp", event.target.checked)}
          required
        />
        <span>I give Parkside permission to follow up about this workflow.</span>
      </label>

      <p>{intakeReplyWindow}</p>
      <button className="btn intake-submit" type="submit" disabled={phase === "sending"}>
        {phase === "sending" ? "Sending…" : "Send the request"}
      </button>
      {status && phase === "error" ? (
        <p className="notice" role="status">
          {status}
        </p>
      ) : null}
    </form>
      )}
    </div>
  );
}

function FormSection({
  title,
  description,
  children,
}: Readonly<{
  title: string;
  description: string;
  children: React.ReactNode;
}>) {
  const headingId = `${title.toLowerCase().replaceAll(" ", "-")}-heading`;
  return (
    <section className="form-section" aria-labelledby={headingId}>
      <div className="form-section-header">
        <h2 id={headingId}>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="field-grid">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  required,
  full,
  children,
}: Readonly<{
  id: string;
  label: string;
  required?: boolean;
  full?: boolean;
  children: React.ReactNode;
}>) {
  return (
    <div className={full ? "field full" : "field"}>
      <label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </label>
      {children}
    </div>
  );
}
