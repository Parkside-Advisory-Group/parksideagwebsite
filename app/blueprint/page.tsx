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
  title: "Blueprint for NWI firms",
  description: `A ${blueprintFee} Blueprint for one workflow, for firms in Northwest Indiana and Chicagoland. Credited toward First Workflow. You keep the plan.`,
  path: "/blueprint"
});

const blueprintService = {
  "@type": "Service",
  "@id": `${siteUrl}/blueprint#blueprint`,
  name: "Blueprint",
  description: "A plan for one workflow, with an owner on every step.",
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

const points = ["Owners and next steps", "What to build first", "Where a person decides"];

const structuredData = createPageStructuredData({
  id: `${siteUrl}/blueprint#webpage`,
  path: "/blueprint",
  name: "Blueprint",
  description: "A plan for one workflow.",
  breadcrumbItems: createPageBreadcrumbItems("Blueprint", "/blueprint"),
  mainEntity: referenceNode(`${siteUrl}/blueprint#blueprint`),
  extraNodes: [blueprintService]
});

const planRows: Array<[string, string, string]> = [
  ["Estimate sent", "Estimator", "Follow up in 48 hours"],
  ["Customer calls back", "Office lead", "Same day"],
  ["Job approved", "Project manager", "Schedule within a week"],
  ["Invoice", "Owner signs off", "Before it goes out"],
];

export default function BlueprintPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="blueprint-title"
        eyebrow="Blueprint"
        title={<>A plan for <em>one workflow.</em></>}
        sub={`${blueprintFee}. Credited toward First Workflow.`}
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
          <figure className="px-sheet" aria-label="Illustrative Blueprint page">
            <figcaption>
              <span>Blueprint · Workflow 01</span>
              <span className="px-sheet-tag">Illustrative</span>
            </figcaption>
            <div className="px-sheet-head" aria-hidden="true">
              <span>Step</span><span>Owner</span><span>Next</span>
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
            <p className="px-sheet-foot">A person decides at every step.</p>
          </figure>
        }
      />
      <section className="px-section" aria-labelledby="blueprint-get">
        <div className="px-wrap">
          <header className="px-head px-reveal">
            <p className="px-eyebrow">What you get</p>
            <h2 id="blueprint-get" className="px-title">Yours to <em>keep.</em></h2>
            <p className="px-sub">You keep the plan, whether we build it or not.</p>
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
