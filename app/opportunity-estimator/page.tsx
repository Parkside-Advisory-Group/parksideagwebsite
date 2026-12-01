import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { OpportunityEstimator } from "../../components/OpportunityEstimator";
import { primaryCta } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Where the work stalls",
  description: "A few questions about one workflow. Then one next step.",
  path: "/opportunity-estimator"
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/opportunity-estimator#webpage`,
  path: "/opportunity-estimator",
  name: "Where the work stalls",
  description: "A few questions about one workflow.",
  breadcrumbItems: createPageBreadcrumbItems("Your workflow", "/opportunity-estimator"),
  potentialAction: {
    "@type": "AssessAction",
    name: "Estimate the workflow automation opportunity",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteUrl}/opportunity-estimator`
    }
  }
});

export default function OpportunityEstimatorPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero dark-band">
        <div className="container split">
          <div>
            <p className="eyebrow light">Start: 2 minutes</p>
            <h1 className="page-title">Where does the work stall?</h1>
          </div>
          <div>
            <p className="lede">A few questions. Your answer in plain words.</p>
            <div className="button-row">
              <Link className="btn" href="/intake">
                {primaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Suspense fallback={<p className="lede">Loading the readiness check.</p>}>
            <OpportunityEstimator />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
