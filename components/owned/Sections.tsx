import Link from "next/link";
import {
  firstWorkflowMilestones,
  guarantee,
  methodMoves,
  notForYou,
  offers,
  primaryCta,
  type Offer,
} from "../../lib/content";
import { LineArrow } from "../LineArrow";
import { TrackedLink } from "../TrackedLink";

/** Spot. Own. Chase. Check. Four cards, numbered. */
export function MethodGrid({
  titleId = "method-title",
  level = "h2",
  bare = false,
}: {
  titleId?: string;
  level?: "h1" | "h2";
  bare?: boolean;
}) {
  const Heading = level;
  return (
    <section className="px-section px-method" aria-labelledby={bare ? undefined : titleId} aria-label={bare ? "The four moves" : undefined}>
      <div className="px-wrap">
        {bare ? null : (
        <header className="px-head px-reveal">
          <p className="px-eyebrow">The Owned Workflow</p>
          <Heading id={titleId} className="px-title">
            Spot. Own. <em>Chase. Check.</em>
          </Heading>
          <p className="px-sub">Four moves. Every workflow we fix runs on them.</p>
        </header>
        )}
        <ol className="px-moves">
          {methodMoves.map((move, index) => (
            <li key={move.id} className="px-move px-reveal" style={{ transitionDelay: `${index * 80}ms` }}>
              <span className="px-move-num" aria-hidden="true">
                0{index + 1}
              </span>
              <h3>{move.name}</h3>
              <p className="px-move-line">{move.line}</p>
              <p className="px-move-detail">{move.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Day 0 to Day 30. The First Workflow on a line. */
export function Timeline() {
  return (
    <section className="px-section px-timeline" aria-labelledby="timeline-title">
      <div className="px-wrap">
        <header className="px-head px-reveal">
          <p className="px-eyebrow light">First Workflow</p>
          <h2 id="timeline-title" className="px-title">
            Running in <em>30 days.</em>
          </h2>
          <p className="px-sub">One workflow. One price. A date on the calendar.</p>
        </header>
        <ol className="px-days px-reveal">
          {firstWorkflowMilestones.map((milestone, index) => (
            <li key={milestone.day} style={{ transitionDelay: `${150 + index * 140}ms` }}>
              <span className="px-day">{milestone.day}</span>
              <h3>{milestone.title}</h3>
              <p>{milestone.line}</p>
            </li>
          ))}
        </ol>
        <p className="px-guarantee px-reveal">
          <strong>Our promise.</strong> {guarantee}
        </p>
      </div>
    </section>
  );
}

/** Big number, small unit: "$4,000–$8,000" over "fixed". */
function PriceLabel({ label }: { label: string }) {
  const match = /^(\$[\d,]+–\$[\d,]+)\s*(.*)$/.exec(label);
  if (!match) return <p className="px-rung-price">{label}</p>;
  const raw = match[2].trim();
  const unit = raw === "/mo" ? "per month" : raw.replace(/^\/\s*/, "per ");
  return (
    <p className="px-rung-price">
      {match[1]}
      {unit ? <span className="px-rung-unit">{unit}</span> : null}
    </p>
  );
}

function rungTone(offer: Offer): string {
  if (offer.id === "first-workflow") return "is-feature";
  if (offer.feeLabel === "Free") return "is-free";
  return "";
}

/** The full price ladder. Every rung has a number. */
export function Ladder({ titleId = "ladder-title", level = "h2" }: { titleId?: string; level?: "h1" | "h2" }) {
  const Heading = level;
  return (
    <section className="px-section px-ladder" aria-labelledby={titleId}>
      <div className="px-wrap">
        <header className="px-head px-reveal">
          <p className="px-eyebrow">Pricing</p>
          <Heading id={titleId} className="px-title">
            Every step <em>has a price.</em>
          </Heading>
          <p className="px-sub">Start free. Pay when there&apos;s a plan. Scope in writing first.</p>
        </header>
        <ol className="px-rungs">
          {offers.map((offer, index) => (
            <li key={offer.id} id={offer.id} className={`px-rung px-reveal ${rungTone(offer)}`} style={{ transitionDelay: `${index * 60}ms` }}>
              {offer.id === "first-workflow" && <span className="px-rung-flag">Core offer</span>}
              <span className="px-rung-step" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{offer.name}</h3>
              <PriceLabel label={offer.feeLabel} />
              <p className="px-rung-summary">{offer.summary}</p>
              <ul>
                {offer.outcomes.slice(0, 3).map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="px-ladder-note px-reveal">
          Blueprint is credited in full toward First Workflow. Keep Running is month to month after three months.
        </p>
      </div>
    </section>
  );
}

/** Who should skip us. Said plainly. */
export function NotForYou() {
  return (
    <section className="px-section px-notfor" aria-labelledby="notfor-title">
      <div className="px-wrap px-split">
        <header className="px-head px-reveal">
          <p className="px-eyebrow">Straight answer</p>
          <h2 id="notfor-title" className="px-title">
            Skip us <em>if…</em>
          </h2>
        </header>
        <ul className="px-notfor-list px-reveal">
          {notForYou.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Closing call to action. Always the Stall Check. */
export function CheckBand({ location }: { location: string }) {
  return (
    <section className="px-band" aria-labelledby={`band-${location}`}>
      <div className="px-wrap px-band-inner px-reveal">
        <h2 id={`band-${location}`}>
          Find your stall. <em>Free.</em>
        </h2>
        <p>Two minutes. One first move. No sign-up.</p>
        <div className="px-actions">
          <TrackedLink
            className="px-button is-light"
            href="/stall-check"
            eventName="stall_check_cta_click"
            eventProperties={{ location }}
          >
            {primaryCta} <LineArrow />
          </TrackedLink>
          <Link className="px-button is-ghost" href="/intake">
            Book a call
          </Link>
        </div>
      </div>
    </section>
  );
}

/** One honest proof block. Illustrative until a client says otherwise. */
export function ProofBlock() {
  const rows: Array<[string, string, string]> = [
    ["Estimate", "No date", "On the board"],
    ["Owner", "Nobody", "Office lead"],
    ["Next step", "None", "Call today"],
    ["Follow-up", "If someone remembers", "Reminder at 48 hours"],
  ];
  return (
    <section className="px-section px-proof" aria-labelledby="proof-title">
      <div className="px-wrap">
        <header className="px-head px-reveal">
          <p className="px-eyebrow">Illustrative example · Not a client result</p>
          <h2 id="proof-title" className="px-title">
            Same job. <em>New owner.</em>
          </h2>
          <p className="px-sub">The fix is a name on the next step, and a nudge that never forgets.</p>
        </header>
        <div className="px-compare px-reveal" role="table" aria-label="One estimate, before and after">
          <div className="px-compare-row is-head" role="row">
            <span role="columnheader">Commercial roof repair</span>
            <span role="columnheader" className="is-before">Before</span>
            <span role="columnheader" className="is-after">After</span>
          </div>
          {rows.map(([label, before, after]) => (
            <div className="px-compare-row" role="row" key={label}>
              <span role="rowheader">{label}</span>
              <span role="cell" className="is-before">{before}</span>
              <span role="cell" className="is-after">{after}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Four plain facts under the hero. */
export function TrustRow() {
  const items = ["Crown Point, Indiana", "NWI and Chicagoland", "Free first look", "Reply in 2 business days"];
  return (
    <ul className="px-trust px-wrap" aria-label="How we work with you">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
