import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { FlowBoard } from "../../components/owned/FlowBoard";
import { PageHero } from "../../components/owned/PageHero";
import { CheckBand, MethodGrid, NotForYou, Timeline } from "../../components/owned/Sections";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "The method: Map, Cut, Chase, Check",
  description:
    "Map the work. Cut the waste. Then AI does the busywork and a person approves. One workflow, running in 30 days.",
  path: "/method",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/method#webpage`,
  path: "/method",
  name: "The Owned Workflow",
  description: "Map, Cut, Chase, Check.",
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
        title={<>Map. Cut. <em>Chase. Check.</em></>}
        sub="Fix the process. Then add AI."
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
              Fix it first. <em>Then AI.</em>
            </h2>
          </header>
          <ul className="px-principle-list px-reveal">
            <li><strong>Waste goes first.</strong> No AI on a broken process.</li>
            <li><strong>You sign off.</strong> Nothing gets built until you approve the map.</li>
            <li><strong>A person decides.</strong> AI drafts and reminds. It doesn&apos;t send.</li>
            <li><strong>You own it.</strong> The maps and the workflow stay yours.</li>
          </ul>
        </div>
      </section>
      <Timeline />
      <NotForYou />
      <CheckBand location="method_footer" />
    </main>
  );
}
