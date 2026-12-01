import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../components/JsonLd";
import { TrackedLink } from "../components/TrackedLink";
import { LedgerMotion } from "../components/LedgerMotion";
import { HeroShift, RevealOnScroll } from "../components/HeroShift";
import { CountFigure } from "../components/CountFigure";
import { PhoneNote, PipelineBoard, StallCompare, TrustStrip } from "../components/HomeScenes";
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

function PriceFigure({ offer }: { offer: Offer }) {
  if (offer.id === "security-check") return <CountFigure value={500} />;
  if (offer.id === "blueprint") return <CountFigure value={1500} />;
  if (offer.id === "build") return <span>Quoted</span>;
  return <span>Free</span>;
}

export default function HomePage() {
  const priced = priceOrder
    .map((id) => offers.find((offer) => offer.id === id))
    .filter((offer): offer is Offer => Boolean(offer));

  return (
    <main className="atelier-home">
      <JsonLd data={structuredData} />
      <RevealOnScroll />
      <section className="atelier-hero ledger-hero cine-hero" aria-labelledby="hero-title">
        <HeroShift>
          <picture>
            <source srcSet="/photos/hero.avif" type="image/avif" />
              <img
              src="/photos/hero.webp"
              alt="A white work van on a city street, graded for a dark hero."
              width={1400}
              height={928}
              sizes="100vw"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </HeroShift>
        <div className="cine-shade" aria-hidden="true" />
        <div className="ledger-copy">
          <p className="atelier-label">Northwest Indiana / Chicagoland</p>
          <h1 id="hero-title">
            {heroHeadline.replace(" It stalls.", "")}
            <br />
            <em>It stalls.</em>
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
              <TrackedLink
                className="atelier-button cine-ghost"
                href="#workflow-readiness"
                eventName="estimator_cta_click"
                eventProperties={{ location: "home_hero", href: "#workflow-readiness" }}
              >
                Find your stall
              </TrackedLink>
            </div>
          </div>
        </div>
        <LedgerMotion />
      </section>

      <TrustStrip />
      <StallCompare />
      <PipelineBoard />
      <PhoneNote />

      <section className="cine-band cine-prices" id="approach" aria-labelledby="prices-title">
        <div className="cine-intro">
          <h2 id="prices-title">
            What it <em>costs.</em>
          </h2>
        </div>
        <ol className="price-board">
          {priced.map((offer) => (
            <li key={offer.id}>
              <p className="price-figure">
                <PriceFigure offer={offer} />
              </p>
              <h3>{offer.name}</h3>
              <p>{offer.summary}</p>
              <Link href={offer.href}>{offer.name}</Link>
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
        <h2>
          Four <em>workflows.</em>
        </h2>
        <WorkflowExplorer />
      </section>

      <section className="atelier-readiness atelier-pad" id="workflow-readiness" aria-labelledby="readiness-title">
        <h2 id="readiness-title">
          Where does your work <em>stall?</em>
        </h2>
        <CompactReadiness />
      </section>
    </main>
  );
}
