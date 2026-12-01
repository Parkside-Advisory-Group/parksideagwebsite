import { LineArrow } from "./LineArrow";
import Link from "next/link";

/** A firm statement. No personal bio and no portrait. */
export function FounderNote() {
  return (
    <section className="firm-band atelier-pad" aria-labelledby="firm-title">
      <div className="firm-copy">
        <span className="atelier-label">The firm</span>
        <h2 id="firm-title">Work goes quiet when nobody owns the next step.</h2>
        <p>We put a name on it. Simple AI does the chasing. A person still decides.</p>
        <Link className="atelier-text-link" href="/about">
          How we work <span aria-hidden="true"><LineArrow /></span>
        </Link>
      </div>
    </section>
  );
}
