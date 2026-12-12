import type { Metadata } from "next";
import { useCases } from "../../lib/content";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { PageHero } from "../../components/owned/PageHero";
import { CheckBand } from "../../components/owned/Sections";
import { LineArrow } from "../../components/LineArrow";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createPageBreadcrumbItems,
  createPageStructuredData,
  createUseCaseItemList,
  referenceNode,
  siteUrl
} from "../../lib/structured-data";

const description =
  "Six places work stalls for firms in Northwest Indiana and Chicagoland: intake, follow-up, reporting, handoffs, and who owns the next step.";

export const metadata: Metadata = createRouteMetadata({
  title: "Use cases for NWI and Chicagoland firms",
  description,
  path: "/use-cases"
});

const useCaseList = createUseCaseItemList(useCases);
const structuredData = createPageStructuredData({
  id: `${siteUrl}/use-cases#webpage`,
  path: "/use-cases",
  name: "Use cases for NWI and Chicagoland firms",
  description,
  breadcrumbItems: createPageBreadcrumbItems("Use Cases", "/use-cases"),
  mainEntity: referenceNode(`${siteUrl}/use-cases#use-case-list`),
  extraNodes: [useCaseList]
});

export default function UseCasesPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="use-cases-title"
        eyebrow="Use cases"
        title={<>Six places <em>work stalls.</em></>}
        sub="Pick the one your team feels most."
      />
      <section className="px-section" aria-label="Where work stalls">
        <div className="px-wrap">
          <ol className="px-cards is-3">
            {useCases.map((useCase, index) => (
              <li className="px-card is-case px-reveal" key={useCase.title} style={{ transitionDelay: `${(index % 3) * 80}ms` }}>
                <span className="px-card-kicker">{useCase.category}</span>
                <h2>{useCase.title}</h2>
                <p>{useCase.description}</p>
                <ul>
                  {useCase.signals.map((signal) => (
                    <li key={signal}>{signal}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <Link className="px-feature px-reveal" href="/use-cases/contractors">
            <span className="px-eyebrow light">One trade, in detail</span>
            <strong>
              Contractors: the handoff is <em>the leak.</em>
            </strong>
            <LineArrow />
          </Link>
        </div>
      </section>
      <CheckBand location="use_cases_footer" />
    </main>
  );
}
