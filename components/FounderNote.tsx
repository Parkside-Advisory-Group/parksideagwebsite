import { LineArrow } from "./LineArrow";
import Link from "next/link";

/**
 * Founder note. The photograph slot stays out until a real photo is supplied.
 * Do not use a generated image of Anthony. The site logo is unchanged.
 */
export function FounderNote() {
  return (
    <section className="founder-note atelier-pad" aria-labelledby="founder-note-title">
      <div className="founder-copy">
        <span className="atelier-label">Founder</span>
        <h2 id="founder-note-title">Anthony Mora.</h2>
        <p>
          Work goes quiet when nobody owns the next step. I fix that, one workflow at a time.
        </p>
        <Link className="atelier-text-link" href="/about">
          About Anthony Mora <span aria-hidden="true"><LineArrow /></span>
        </Link>
      </div>
    </section>
  );
}
