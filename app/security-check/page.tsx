import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { PageHero } from "../../components/owned/PageHero";
import { CheckBand } from "../../components/owned/Sections";
import { LineArrow } from "../../components/LineArrow";
import {
  SECURITY_CHECK_FEE_USD,
  offers,
  primaryCta,
  securityCheckDeliverables,
  securityCheckDisclaimer,
  securityCheckTerms
} from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createPageBreadcrumbItems,
  createPageStructuredData,
  organizationId,
  referenceNode,
  serviceAreaPlace,
  siteUrl
} from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Free Security Check for NWI firms",
  description:
    "The free Security Check takes about two weeks and three short sessions. Firms in Northwest Indiana and Chicagoland get a written list of what to fix first.",
  path: "/security-check"
});

const service = {
  "@type": "Service",
  "@id": `${siteUrl}/security-check#security-check`,
  name: "AI-Ready Security Check",
  description: offers.find((offer) => offer.id === "security-check")?.summary ?? "Who has access, where your data lives, and where AI is already in use.",
  disambiguatingDescription: securityCheckDisclaimer,
  provider: { "@id": organizationId },
  serviceType: "AI-Ready Security Check",
  areaServed: serviceAreaPlace(),
  url: `${siteUrl}/security-check`,
  offers: {
    "@type": "Offer",
    price: SECURITY_CHECK_FEE_USD,
    priceCurrency: "USD"
  }
};

const structuredData = createPageStructuredData({
  id: `${siteUrl}/security-check#webpage`,
  path: "/security-check",
  name: "Security Check",
  description: "A clear view of systems, access, and AI risk.",
  breadcrumbItems: createPageBreadcrumbItems("Security Check", "/security-check"),
  mainEntity: referenceNode(`${siteUrl}/security-check#security-check`),
  extraNodes: [service]
});

const facts: Array<[string, string]> = [
  ["Free", "No fee"],
  ["2 weeks", "About"],
  ["3", "Short sessions"],
];

export default function SecurityCheckPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="security-title"
        eyebrow="AI-Ready Security Check"
        title={<>See the risk <em>before you automate.</em></>}
        sub="Free. A clear list of what to fix first."
        tone="amber"
        actions={
          <>
            <Link className="px-button" href="/intake?interest=security-check">
              Request the Security Check <LineArrow />
            </Link>
            <Link className="px-button is-ghost" href="/stall-check">
              {primaryCta}
            </Link>
          </>
        }
        aside={
          <div className="px-scan" aria-label="What we look at">
            <p className="px-scan-title">What we look at</p>
            <ol>
              {securityCheckDeliverables.map((item, index) => (
                <li key={item} style={{ animationDelay: `${index * 0.35}s` }}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        }
      />
      <section className="px-section" aria-labelledby="security-terms">
        <div className="px-wrap">
          <header className="px-head px-reveal">
            <p className="px-eyebrow">How it runs</p>
            <h2 id="security-terms" className="px-title">Short. <em>Plain.</em></h2>
            <p className="px-sub">{securityCheckTerms}</p>
          </header>
          <dl className="px-stats px-reveal">
            {facts.map(([value, label]) => (
              <div key={value}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="px-fineprint px-reveal">{securityCheckDisclaimer}</p>
        </div>
      </section>
      <CheckBand location="security_footer" />
    </main>
  );
}
