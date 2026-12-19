import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { Lanterns } from "../../components/owned/Lanterns";
import { IntakeAdvisor } from "../../components/IntakeAdvisor";
import { securityCheckDisclaimer } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Book a call",
  description:
    "Tell us one workflow and how it is handled today. We reply by email to set up a free 20-minute call for firms in Northwest Indiana and Chicagoland.",
  path: "/intake"
});

const structuredData = createPageStructuredData({
  pageType: "ContactPage",
  id: `${siteUrl}/intake#contactpage`,
  path: "/intake",
  name: "Book a call",
  description: "Book a free 20-minute call.",
  breadcrumbItems: createPageBreadcrumbItems("Intake", "/intake"),
  potentialAction: {
    "@type": "ContactAction",
    name: "Book a call",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteUrl}/intake`
    }
  }
});

const introductions = {
  snapshot: {
    eyebrow: "Book a call",
    title: "Let's find your stall.",
    lede: "Tell us one workflow.",
    next: [
      "You tell us one workflow.",
      "We reply to set up 20 minutes.",
      "You get where it stalls, the first move, and a straight answer, even if it's 'not yet.'"
    ]
  },
  "security-check": {
    eyebrow: "Security Check",
    title: "Request the Security Check.",
    lede: "Security Check. Free.",
    next: [
      "Tell us your systems at a high level. No passwords.",
      "We reply to book a 30-minute kickoff.",
      "You get a written list of what to fix first."
    ],
    disclaimer: securityCheckDisclaimer
  },
  blueprint: {
    eyebrow: "Blueprint",
    title: "Request the Blueprint.",
    lede: "Blueprint $1,500–$3,000. Credited toward First Workflow.",
    next: ["About two weeks.", "You get a written plan for one workflow.", "You keep the plan, whether we build it or not."]
  }
} as const;

export default async function IntakePage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const interest = Array.isArray(query.interest) ? query.interest[0] : query.interest;
  const intro =
    interest === "security-check" || interest === "blueprint" ? introductions[interest] : introductions.snapshot;

  return (
    <main className="px-page px-intake">
      <JsonLd data={structuredData} />
      <section className="px-night px-intake-zone">
        <Lanterns />
        <IntakeAdvisor query={query} intro={intro} />
      </section>
    </main>
  );
}
