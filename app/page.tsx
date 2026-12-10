import type { Metadata } from "next";
import { JsonLd } from "../components/JsonLd";
import { TrackedLink } from "../components/TrackedLink";
import { LedgerMotion } from "../components/LedgerMotion";
import { HeroAmbient } from "../components/HeroAmbient";
import { HeroShift } from "../components/HeroShift";
import { LineArrow } from "../components/LineArrow";
import { TrustStrip } from "../components/HomeScenes";
import { Reveal } from "../components/owned/Reveal";
import { StallCheck } from "../components/owned/StallCheck";
import { CheckBand, Ladder, MethodGrid, NotForYou, ProofBlock, Timeline } from "../components/owned/Sections";
import { heroCta, heroHeadline, heroSubhead } from "../lib/content";
import { createRouteMetadata } from "../lib/metadata";
import {
  createHomeBreadcrumbItems,
  createPageStructuredData,
  offerCatalogId,
  professionalServiceId,
  referenceNode,
  siteUrl,
} from "../lib/structured-data";

const description =
  "Most work isn't lost. It stalls. Take the free Stall Check, then get one workflow owned and running in 30 days. For firms in Northwest Indiana and Chicagoland.";

export const metadata: Metadata = createRouteMetadata({
  title: "AI & Workflow Help for NWI & Chicagoland Firms | Parkside",
  description,
  path: "/",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/#webpage`,
  path: "/",
  name: "Parkside Advisory Group",
  description:
    "Parkside finds where work stalls, puts a name on every next step, and uses simple AI to do the chasing. One workflow, running in 30 days.",
  breadcrumbItems: createHomeBreadcrumbItems(),
  mainEntity: [referenceNode(professionalServiceId), referenceNode(offerCatalogId)],
});

export default function HomePage() {
  const [lead, tail] = heroHeadline.split(" It stalls.");
  return (
    <main className="atelier-home px-home">
      <JsonLd data={structuredData} />
      <Reveal />
      <section className="atelier-hero ledger-hero cine-hero px-hero" aria-labelledby="hero-title">
        <HeroShift>
          <HeroAmbient />
        </HeroShift>
        <div className="cine-shade px-hero-shade" aria-hidden="true" />
        <div className="ledger-copy px-hero-copy">
          <p className="px-eyebrow light">Northwest Indiana / Chicagoland</p>
          <h1 id="hero-title" className="px-hero-title">
            {lead}
            {tail}
            <br />
            <em>It stalls.</em>
          </h1>
          <p className="px-hero-sub">{heroSubhead}</p>
          <div className="px-actions">
            <TrackedLink
              className="px-button"
              href="#stall-check"
              eventName="stall_check_cta_click"
              eventProperties={{ location: "home_hero" }}
            >
              {heroCta} <LineArrow />
            </TrackedLink>
            <TrackedLink
              className="px-button is-ghost"
              href="/method"
              eventName="method_cta_click"
              eventProperties={{ location: "home_hero" }}
            >
              See the method
            </TrackedLink>
          </div>
        </div>
        <LedgerMotion />
      </section>

      <TrustStrip />

      <MethodGrid />

      <section className="px-section px-checkzone" id="stall-check" aria-labelledby="check-title">
        <div className="px-wrap px-checkzone-grid">
          <header className="px-head px-reveal">
            <p className="px-eyebrow light">Free Stall Check</p>
            <h2 id="check-title" className="px-title">
              Where does yours <em>stall?</em>
            </h2>
            <p className="px-sub">Six taps. One first move. No sign-up.</p>
          </header>
          <div className="px-reveal">
            <StallCheck location="home" headingLevel="h3" />
          </div>
        </div>
      </section>

      <Timeline />
      <ProofBlock />
      <Ladder />
      <NotForYou />
      <CheckBand location="home_footer" />
    </main>
  );
}
