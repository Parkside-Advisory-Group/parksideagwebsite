import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { CheckBand, MethodGrid, NotForYou, Timeline } from "../../components/owned/Sections";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "The method: Spot, Own, Chase, Check",
  description:
    "Spot where work stalls. Own every next step. Let simple AI chase. A person checks. One workflow, running in 30 days.",
  path: "/method",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/method#webpage`,
  path: "/method",
  name: "The Owned Workflow",
  description: "Spot, Own, Chase, Check.",
  breadcrumbItems: createPageBreadcrumbItems("Method", "/method"),
});

export default function MethodPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <div className="px-page-top">
        <MethodGrid level="h1" titleId="method-page-title" />
      </div>
      <section className="px-section px-principles" aria-labelledby="principles-title">
        <div className="px-wrap px-split">
          <header className="px-head px-reveal">
            <h2 id="principles-title" className="px-title">
              People own it. <em>AI chases.</em>
            </h2>
          </header>
          <ul className="px-principle-list px-reveal">
            <li><strong>One workflow at a time.</strong> Fix one. Then the next.</li>
            <li><strong>Your tools.</strong> We build inside what you already use.</li>
            <li><strong>A person decides.</strong> AI drafts and reminds. It doesn&apos;t sign off.</li>
            <li><strong>You own it.</strong> The workflow, the plan and the notes stay yours.</li>
          </ul>
        </div>
      </section>
      <Timeline />
      <NotForYou />
      <CheckBand location="method_footer" />
    </main>
  );
}
