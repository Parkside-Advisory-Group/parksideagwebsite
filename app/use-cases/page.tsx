import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { primaryCta, useCases } from "../../lib/content";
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
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Use cases</p>
          <h1 className="page-title">Six places work stalls.</h1>
          <p className="lede">Pick the one your team feels most.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container grid-3">
          {useCases.map((useCase) => (
            <article className="card" key={useCase.title}>
              <span className="meta">{useCase.category}</span>
              <h2>{useCase.title}</h2>
              <p>{useCase.description}</p>
              <ul className="plain-list">
                {useCase.signals.map((signal) => (
                  <li key={signal}>{signal}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2 className="section-title">See one job go quiet.</h2>
          <p className="lede">The full example lives on the homepage. Illustrative example. Not a client result.</p>
          <Link className="atelier-text-link" href="/#teardown">
            Where an estimate goes quiet
          </Link>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Link className="btn" href="/intake">
            {primaryCta}
          </Link>
        </div>
      </section>
    </main>
  );
}
