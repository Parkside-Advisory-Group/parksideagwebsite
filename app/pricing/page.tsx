import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { Lanterns } from "../../components/owned/Lanterns";
import { CheckBand, Ladder, NotForYou, Timeline } from "../../components/owned/Sections";
import { offers } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createOfferServiceId,
  createOfferServiceNode,
  createPageBreadcrumbItems,
  createPageStructuredData,
  referenceNode,
  siteUrl,
} from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Pricing",
  description:
    "Stall Check and Security Check are free. Blueprint $750–$1,500. First Workflow $4,000–$8,000 fixed, running in 30 days. Keep Running from $1,000 a month.",
  path: "/pricing",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/pricing#webpage`,
  path: "/pricing",
  name: "Parkside pricing",
  description: "Every step has a price.",
  breadcrumbItems: createPageBreadcrumbItems("Pricing", "/pricing"),
  mainEntity: offers.map((offer) => referenceNode(createOfferServiceId(offer, "/pricing"))),
  extraNodes: offers.map((offer) => createOfferServiceNode(offer, "/pricing")),
});

const faqs: Array<[string, string]> = [
  ["Why a range?", "The price depends on the workflow. You get a fixed number in writing before you pay."],
  ["What if it doesn't work?", "By day 14 you have the stall found, owners named and a plan in writing, or we refund the Blueprint."],
  ["Do we need new software?", "Usually not. We build in the tools you already use."],
  ["Can we stop?", "Yes. Each step stands on its own. Keep Running is month to month after three months."],
];

export default function PricingPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <div className="px-page-top px-night">
        <Lanterns />
        <Ladder level="h1" titleId="pricing-title" />
      </div>
      <Timeline />
      <section className="px-section px-faq" aria-labelledby="faq-title">
        <div className="px-wrap px-split">
          <header className="px-head px-reveal">
            <h2 id="faq-title" className="px-title">
              Fair <em>questions.</em>
            </h2>
          </header>
          <dl className="px-faq-list px-reveal">
            {faqs.map(([question, answer]) => (
              <div key={question}>
                <dt>{question}</dt>
                <dd>{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <NotForYou />
      <CheckBand location="pricing_footer" />
    </main>
  );
}
