import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../components/JsonLd";
import { LineArrow } from "../components/LineArrow";
import { TrackedLink } from "../components/TrackedLink";
import { LedgerMotion } from "../components/LedgerMotion";
import { TradePhoto } from "../components/TradePhoto";
import { WorkflowExplorer } from "../components/experience/WorkflowExplorer";
import { CompactReadiness } from "../components/CompactReadiness";
import { heroCta, heroHeadline, offers, type Offer } from "../lib/content";
import { createRouteMetadata } from "../lib/metadata";
import {
  createHomeBreadcrumbItems,
  createPageStructuredData,
  offerCatalogId,
  professionalServiceId,
  referenceNode,
  siteUrl,
} from "../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "AI & Workflow Help for NWI & Chicagoland Firms | Parkside",
  description:
    "Most work isn't lost. It stalls. Parkside finds where estimates, follow-ups and handoffs stall for 5–75 person firms in Northwest Indiana and Chicagoland.",
  path: "/",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/#webpage`,
  path: "/",
  name: "Parkside Advisory Group",
  description:
    "Parkside finds where estimates, follow-ups and handoffs stall for owner-led firms of 5–75 people, puts a name on each one, and uses simple AI to do the chasing.",
  breadcrumbItems: createHomeBreadcrumbItems(),
  mainEntity: [
    referenceNode(professionalServiceId),
    referenceNode(offerCatalogId),
  ],
});

const priceOrder = ["snapshot", "security-check", "blueprint", "build"] as const;

function priceFigure(offer: Offer) {
  if (offer.id === "build") return "Quoted";
  return offer.feeLabel;
}

export default function HomePage() {
  const priced = priceOrder
    .map((id) => offers.find((offer) => offer.id === id))
    .filter((offer): offer is Offer => Boolean(offer));

  return (
    <main className="atelier-home">
      <JsonLd data={structuredData} />
      <section className="atelier-hero ledger-hero" aria-labelledby="hero-title">
        <div className="ledger-copy">
          <p className="atelier-label">Northwest Indiana / Chicagoland</p>
          <h1 id="hero-title">
            {heroHeadline.replace(" It stalls.", "")}
            <br />
            It stalls.
          </h1>
          <div className="hero-description">
            <p>
              We find where your estimates, follow-ups and handoffs stall, put a name on each one, and let simple AI do
              the chasing.
            </p>
            <div className="hero-actions">
              <TrackedLink
                className="atelier-button"
                href="/intake"
                eventName="snapshot_cta_click"
                eventProperties={{ location: "home_hero", href: "/intake" }}
              >
                {heroCta}
              </TrackedLink>
            </div>
          </div>
        </div>
        <LedgerMotion />
      </section>

      <section className="home-prices atelier-pad" id="approach" aria-labelledby="prices-title">
        <h2 id="prices-title">What it costs.</h2>
        <ol className="price-list">
          {priced.map((offer) => (
            <li key={offer.id}>
              <p className="price-figure">{priceFigure(offer)}</p>
              <h3>{offer.name}</h3>
              <p>{offer.summary}</p>
              <Link className="atelier-text-link" href={offer.href}>
                {offer.name} <span aria-hidden="true"><LineArrow /></span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <TradePhoto
        className="home-photo"
        name="bench"
        alt="Hand tools on a worn workbench: a hammer, pliers, a wrench, and a tape measure."
        width={1200}
        height={900}
      />

      <section className="atelier-capabilities atelier-pad" id="capabilities">
        <h2>Four workflows.</h2>
        <WorkflowExplorer />
      </section>

      <section className="atelier-readiness atelier-pad" id="workflow-readiness" aria-labelledby="readiness-title">
        <h2 id="readiness-title">Where does your work stall?</h2>
        <CompactReadiness />
      </section>
    </main>
  );
}
