function IconPin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function IconMap() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M8.5 12.2 11 14.6 15.8 9.4" />
    </svg>
  );
}

function IconClock() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5L15 15" />
    </svg>
  );
}

const trust = [
  { icon: <IconPin />, label: "Crown Point, IN" },
  { icon: <IconMap />, label: "Serving NWI and Chicagoland" },
  { icon: <IconCheck />, label: "Free first look" },
  { icon: <IconClock />, label: "Reply in 2 business days" },
];

export function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="How we work with you">
      <ul>
        {trust.map((item) => (
          <li key={item.label}>
            {item.icon}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StallCompare() {
  return (
    <section className="cine-band cine-paper" aria-labelledby="compare-title">
      <div className="cine-intro">
        <h2 id="compare-title">
          Quiet work, then <em>an owner.</em>
        </h2>
        <p>Same job. The only change is a name on the next step.</p>
      </div>
      <div className="compare-board">
        <article className="compare-card is-stalled">
          <div className="compare-head">
            <span>Before</span>
            <strong>Stalled</strong>
          </div>
          <ul>
            <li><span>Estimate</span><b>No date</b></li>
            <li><span>Owner</span><b>Nobody</b></li>
            <li><span>Next step</span><b>None</b></li>
          </ul>
        </article>
        <article className="compare-card is-owned">
          <div className="compare-head">
            <span>After</span>
            <strong>Owned</strong>
          </div>
          <ul>
            <li><span>Estimate</span><b>On the board</b></li>
            <li><span>Owner</span><b><i>OL</i> Office lead</b></li>
            <li><span>Next step</span><b>Call today</b></li>
          </ul>
        </article>
      </div>
    </section>
  );
}

export function PipelineBoard() {
  return (
    <section className="cine-band cine-burgundy" aria-labelledby="pipeline-title">
      <div className="cine-intro">
        <h2 id="pipeline-title">
          Estimates that <em>keep moving.</em>
        </h2>
        <p>Illustrative. Not a client result.</p>
      </div>
      <div className="pipeline">
        <div>
          <h3>New</h3>
          <p>Roof repair</p>
          <p className="is-dim">Panel upgrade</p>
        </div>
        <div>
          <h3>Quiet</h3>
          <p className="pipeline-move">Johnson Roofing</p>
        </div>
        <div>
          <h3>Owned</h3>
          <p><i>OL</i> Call today</p>
          <p><i>MK</i> Visit Thursday</p>
        </div>
      </div>
    </section>
  );
}

export function PhoneNote() {
  return (
    <section className="cine-band cine-graphite" aria-labelledby="phone-title">
      <div className="phone-layout">
        <div className="phone">
          <div className="phone-bar" />
          <p className="phone-time">9:14</p>
          <article className="phone-note">
            <span>Parkside</span>
            <strong>Follow-up sent to Johnson Roofing</strong>
            <p>The office lead has the next call. A person still sends it.</p>
          </article>
        </div>
        <div>
          <h2 id="phone-title">
            The next person <em>already knows.</em>
          </h2>
          <p>A note travels with the job. No one starts from a blank text.</p>
        </div>
      </div>
    </section>
  );
}
