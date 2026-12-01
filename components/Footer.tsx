import Link from "next/link";
import { LineArrow } from "./LineArrow";
import { contactEmail } from "../lib/content";

export function Footer() {
  return (
    <footer className="atelier-footer">
      <div className="atelier-footer-top">
        <p>
          Work that keeps moving.
        </p>
        <div>
          <span className="atelier-label">Explore</span>
          <Link href="/services">What we do</Link>
          <Link href="/about">About</Link>
          <Link href="/field-notes">Field notes</Link>
          <Link href="/use-cases">Use cases</Link>
        </div>
        <div>
          <span className="atelier-label">Start here</span>
          <Link href="/intake">Book a free Snapshot with Anthony</Link>
          <Link href="/opportunity-estimator">Find your stall</Link>
          <Link href="/security-check">Security Check</Link>
          <Link href="/blueprint">The Blueprint</Link>
          <Link href="/use-cases/contractors">For contractors</Link>
        </div>
        <div>
          <span className="atelier-label">Contact</span>
          <a className="footer-mail" href={`mailto:${contactEmail}`}>
            {contactEmail} <span aria-hidden="true"><LineArrow /></span>
          </a>
          <a href="https://www.linkedin.com/in/anthonymora1/" rel="noreferrer" target="_blank">
            LinkedIn <span aria-hidden="true"><LineArrow /></span>
          </a>
          <span className="atelier-footer-location">
            Northwest Indiana and Chicagoland. Remote when it fits.
          </span>
        </div>
      </div>
      <Link
        href="/"
        className="atelier-footer-wordmark"
        aria-label="Parkside home"
      >
        Parkside<span aria-hidden="true">.</span>
      </Link>
      <div className="atelier-footer-bottom">
        <span>© {new Date().getFullYear()} Parkside Advisory Group, LLC</span>
        <Link href="/privacy">Privacy policy</Link>
      </div>
    </footer>
  );
}
