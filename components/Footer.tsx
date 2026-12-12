import Link from "next/link";
import { LineArrow } from "./LineArrow";
import { contactEmail, primaryCta } from "../lib/content";

export function Footer() {
  return (
    <footer className="atelier-footer">
      <div className="atelier-footer-top">
        <p>
          Most work isn&apos;t lost. It stalls.
        </p>
        <div>
          <span className="atelier-label">Explore</span>
          <Link href="/method">Method</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/about">About</Link>
          <Link href="/field-notes">Field notes</Link>
          <Link href="/use-cases">Use cases</Link>
        </div>
        <div>
          <span className="atelier-label">Start here</span>
          <Link href="/stall-check">{primaryCta}</Link>
          <Link href="/security-check">Security Check</Link>
          <Link href="/blueprint">Blueprint</Link>
          <Link href="/intake">Book a call</Link>
          <Link href="/use-cases/contractors">For contractors</Link>
        </div>
        <div>
          <span className="atelier-label">Contact</span>
          <a className="footer-mail" href={`mailto:${contactEmail}`}>
            {contactEmail} <span aria-hidden="true"><LineArrow /></span>
          </a>
          <span className="atelier-footer-location">
            Crown Point, Indiana. Serving Northwest Indiana and Chicagoland. Remote when it fits.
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
        <span className="footer-imagery-note">Some imagery on this site is AI-generated.</span>
        <Link href="/privacy">Privacy policy</Link>
      </div>
    </footer>
  );
}
