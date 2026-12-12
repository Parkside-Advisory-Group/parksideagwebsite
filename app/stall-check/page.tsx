import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { Lanterns } from "../../components/owned/Lanterns";
import { StallCheck } from "../../components/owned/StallCheck";
import { methodMoves } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Free Stall Check",
  description:
    "Six questions, about two minutes. Find where your work stalls and get one first move. Free, no sign-up. For firms in Northwest Indiana and Chicagoland.",
  path: "/stall-check",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/stall-check#webpage`,
  path: "/stall-check",
  name: "Free Stall Check",
  description: "Find where your work stalls and get one first move.",
  breadcrumbItems: createPageBreadcrumbItems("Stall Check", "/stall-check"),
});

export default function StallCheckPage() {
  return (
    <main className="px-page px-checkpage">
      <JsonLd data={structuredData} />
      <Reveal />
      <section className="px-section px-checkzone px-night is-page" aria-labelledby="stall-check-title">
        <Lanterns />
        <div className="px-wrap px-checkzone-grid">
          <header className="px-head">
            <p className="px-eyebrow light">Free · About two minutes</p>
            <h1 id="stall-check-title" className="px-title is-xl">
              Find your <em>stall.</em>
            </h1>
            <p className="px-sub">Six taps. One first move. No sign-up.</p>
            <ul className="px-checkpage-moves" aria-label="The four moves we check">
              {methodMoves.map((move) => (
                <li key={move.id}>
                  <strong>{move.name}</strong> {move.line}
                </li>
              ))}
            </ul>
            <p className="px-checkpage-alt">
              Rather talk? <Link href="/intake">Book a call.</Link>
            </p>
          </header>
          <StallCheck location="stall_check_page" />
        </div>
      </section>
    </main>
  );
}
