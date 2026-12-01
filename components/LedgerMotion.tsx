/**
 * The Ledger That Moves.
 * One illustrative job changes from quiet to owned. The change plays once.
 * prefers-reduced-motion shows the owned job immediately and stays still.
 */
export function LedgerMotion() {
  return (
    <figure
      className="ledger"
      aria-label="Illustrative example, not a client result. Estimate EST-1842 for a commercial roof repair has an owner, the office lead, and the next action is to call the customer today."
    >
      <figcaption className="ledger-caption">
        <span>Illustrative example</span>
        <span>Not a client result</span>
      </figcaption>
      <div className="ledger-sheet" aria-hidden="true">
        <div className="ledger-rule" />
        <div className="ledger-head">
          <span>Job ledger</span>
          <span className="ledger-id">
            <i className="ledger-pip" />
            EST-1842
          </span>
        </div>
        <p className="ledger-job">Commercial roof repair</p>
        <dl className="ledger-rows">
          <div>
            <dt>Status</dt>
            <dd className="ledger-line">
              <span className="ledger-before" aria-hidden="true">Stalled</span>
              <span className="ledger-after">Has an owner</span>
            </dd>
          </div>
          <div>
            <dt>Owner</dt>
            <dd className="ledger-line">
              <span className="ledger-before" aria-hidden="true">Unassigned</span>
              <span className="ledger-after"><i className="ledger-avatar" aria-hidden="true">OL</i> Office lead</span>
            </dd>
          </div>
          <div>
            <dt>Next action</dt>
            <dd className="ledger-line">
              <span className="ledger-before" aria-hidden="true">None</span>
              <span className="ledger-after">Call the customer today</span>
            </dd>
          </div>
        </dl>
      </div>
    </figure>
  );
}
