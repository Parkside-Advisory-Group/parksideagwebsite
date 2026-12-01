import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { IntakeAdvisor } from "../../components/IntakeAdvisor";
import { securityCheckDisclaimer } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Book a free Snapshot",
  description:
    "Tell us one workflow and how it is handled today. Anthony replies by email to set up a free Snapshot for firms in Northwest Indiana and Chicagoland.",
  path: "/intake"
});

const structuredData = createPageStructuredData({
  pageType: "ContactPage",
  id: `${siteUrl}/intake#contactpage`,
  path: "/intake",
  name: "Snapshot intake",
  description: "Book a free Snapshot.",
  breadcrumbItems: createPageBreadcrumbItems("Intake", "/intake"),
  potentialAction: {
    "@type": "ContactAction",
    name: "Book a free Snapshot",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteUrl}/intake`
    }
  }
});

const introductions = {
  snapshot: {
    eyebrow: "Snapshot",
    title: "Book a free Snapshot.",
    lede: "Tell us one workflow.",
    next: [
      "You tell us one workflow.",
      "Anthony replies to set up 20 minutes.",
      "You get where it stalls, the first fix, and a straight answer, even if it's 'not yet.'"
    ]
  },
  "security-check": {
    eyebrow: "Security Check",
    title: "Request the Security Check.",
    lede: "Security Check, $500.",
    next: [
      "Tell us your systems at a high level. No passwords.",
      "Anthony replies to book a 30-minute kickoff.",
      "You get a written list of what to fix first."
    ],
    disclaimer: securityCheckDisclaimer
  },
  blueprint: {
    eyebrow: "Blueprint",
    title: "Request the Blueprint.",
    lede: "Blueprint from $1,500. Build is quoted after.",
    next: ["About 30 days. Two sessions.", "You get a written plan for one workflow.", "You keep the plan, whether we build it or not."]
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
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero">
        <div className="container intake-shell">
          <div>
            <p className="eyebrow">{intro.eyebrow}</p>
            <h1 className="page-title">{intro.title}</h1>
            <p className="lede">{intro.lede}</p>
            {"disclaimer" in intro ? <p className="security-disclaimer">{intro.disclaimer}</p> : null}
            <div className="intake-proof-panel" aria-label="What happens after submitting the intake">
              <p className="eyebrow">What happens next</p>
              <ul>
                {intro.next.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <IntakeAdvisor query={query} />
        </div>
      </section>
    </main>
  );
}
