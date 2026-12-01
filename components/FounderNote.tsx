import Image from "next/image";
import { LineArrow } from "./LineArrow";
import Link from "next/link";

/**
 * Portrait slot for Anthony Mora.
 * Replace public/images/anthony-mora.jpg with his photograph when it arrives.
 * Restore "Anthony Mora, founder of Parkside Advisory Group" when the real photo lands.
 * Do not use a generated image of him.
 */
export const founderPortrait = {
  src: "/images/anthony-mora.jpg",
  alt: "Anthony Mora monogram. Photograph to come.",
  width: 800,
  height: 1000
};

export function FounderNote() {
  return (
    <section className="founder-note atelier-pad" aria-labelledby="founder-note-title">
      <div className="founder-portrait">
        <Image
          src={founderPortrait.src}
          alt={founderPortrait.alt}
          width={founderPortrait.width}
          height={founderPortrait.height}
          sizes="(max-width: 760px) 72vw, 280px"
        />
      </div>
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
