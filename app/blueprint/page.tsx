import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { PageHero } from "../../components/owned/PageHero";
import { CheckBand } from "../../components/owned/Sections";
import { LineArrow } from "../../components/LineArrow";
import { BLUEPRINT_FEE_RANGE_USD, blueprintTerms, formatUsdRange, guarantee, primaryCta } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createPageBreadcrumbItems,
  createPageStructuredData,
  organizationId,
  referenceNode,
  serviceAreaPlace,
  siteUrl
} from "../../lib/structured-data";

const blueprintFee = formatUsdRange(BLUEPRINT_FEE_RANGE_USD);
const [blueprintLow, blueprintHigh] = BLUEPRINT_FEE_RANGE_USD;

export const metadata: Metadata = createRouteMetadata({
  title: "Blueprint: map one workflow",
  description: `A ${blueprintFee} Blueprint: two maps of one workflow, today and fixed, signed off before anything is built. For firms in Northwest Indiana and Chicagoland.`,
  path: "/blueprint"
});

const blueprintService = {
  "@type": "Service",
  "@id": `${siteUrl}/blueprint#blueprint`,
  name: "Blueprint",
  description: "Two maps of one workflow: as it runs today, and with the waste cut. Signed off before anything is built.",
  provider: { "@id": organizationId },
  serviceType: "Blueprint",
  areaServed: serviceAreaPlace(),
  url: `${siteUrl}/blueprint`,
  offers: {
    "@type": "Offer",
    priceCurrency: "USD",
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: blueprintLow,
      maxPrice: blueprintHigh,
      priceCurrency: "USD"
    },
    description: `Blueprint, ${blueprintFee}.`
  }
};

const points = ["Today's map", "The fixed map", "Your sign-off"];

const structuredData = createPageStructuredData({
  id: `${siteUrl}/blueprint#webpage`,
  path: "/blueprint",
  name: "Blueprint",
  description: "Two maps of one workflow.",
  breadcrumbItems: createPageBreadcrumbItems("Blueprint", "/blueprint"),
  mainEntity: referenceNode(`${siteUrl}/blueprint#blueprint`),
  extraNodes: [blueprintService]
});

const planRows: Array<[string, string, string]> = [
  ["Re-type the lead", "By hand", "Cut"],
  ["Look up the price", "Every time", "Cut"],
  ["Review the estimate", "Required check", "Keep"],
  ["Follow-up call", "Memory", "AI drafts"],
];

export default function BlueprintPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="blueprint-title"
        eyebrow="Blueprint"
        title={<>Map it <em>before you build.</em></>}
        sub={`${blueprintFee}. Two maps. Credited toward First Workflow.`}
        actions={
          <>
            <Link className="px-button" href="/intake?interest=blueprint">
              Request the Blueprint <LineArrow />
            </Link>
            <Link className="px-button is-ghost" href="/pricing">
              See all pricing
            </Link>
          </>
        }
        aside={
          <figure className="px-sheet" aria-label="Illustrative workflow map">
            <figcaption>
              <span>Workflow map · Estimates</span>
              <span className="px-sheet-tag">Illustrative</span>
            </figcaption>
            <div className="px-sheet-head" aria-hidden="true">
              <span>Step</span><span>Today</span><span>Fixed</span>
            </div>
            <ul>
              {planRows.map(([step, owner, next]) => (
                <li key={step}>
                  <span>{step}</span>
                  <strong>{owner}</strong>
                  <em>{next}</em>
                </li>
              ))}
            </ul>
            <p className="px-sheet-foot">You sign off before we build.</p>
          </figure>
        }
      />
      <section className="px-section" aria-labelledby="blueprint-get">
        <div className="px-wrap">
          <header className="px-head px-reveal">
            <p className="px-eyebrow">What you get</p>
            <h2 id="blueprint-get" className="px-title">Yours to <em>keep.</em></h2>
            <p className="px-sub">You keep the maps, whether we build or not.</p>
          </header>
          <ol className="px-cards is-3">
            {points.map((point, index) => (
              <li className="px-card px-reveal" key={point} style={{ transitionDelay: `${index * 80}ms` }}>
                <span className="px-card-num" aria-hidden="true">0{index + 1}</span>
                <h3>{point}</h3>
              </li>
            ))}
          </ol>
          <div className="px-terms px-reveal">
            <p><strong>{blueprintFee}</strong> {blueprintTerms}</p>
            <p><strong>Our promise.</strong> {guarantee}</p>
          </div>
        </div>
      </section>
      <CheckBand location="blueprint_footer" />
    </main>
  );
}
