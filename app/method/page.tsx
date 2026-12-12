import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { FlowBoard } from "../../components/owned/FlowBoard";
import { PageHero } from "../../components/owned/PageHero";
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
      <PageHero
        id="method-page-title"
        eyebrow="The Owned Workflow"
        title={<>Spot. Own. <em>Chase. Check.</em></>}
        sub="Flip the switch. Watch what stalls."
      >
        <div className="px-wrap px-pagehero-board">
          <FlowBoard location="method_hero" />
        </div>
      </PageHero>
      <MethodGrid bare />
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
