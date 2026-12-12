import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { PageHero } from "../../components/owned/PageHero";
import { CheckBand } from "../../components/owned/Sections";
import { LineArrow } from "../../components/LineArrow";
import { goodFit, notYet, primaryCta } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createPageBreadcrumbItems,
  createPageStructuredData,
  organizationId,
  referenceNode,
  siteUrl
} from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "How we work",
  description:
    "Parkside helps owner-led trades and service businesses in Northwest Indiana and Chicagoland find the work that waits and give it an owner.",
  path: "/about"
});

const structuredData = createPageStructuredData({
  pageType: "AboutPage",
  id: `${siteUrl}/about#aboutpage`,
  path: "/about",
  name: "About Parkside Advisory Group",
  description:
    "How Parkside works with owner-led trades and service businesses in Northwest Indiana and Chicagoland.",
  breadcrumbItems: createPageBreadcrumbItems("About", "/about"),
  about: referenceNode(organizationId),
  mainEntity: referenceNode(organizationId)
});

const beliefs = [
  {
    title: "Where we start",
    body: "A free Stall Check first. Then one workflow, owned and running in 30 days. Spot, Own, Chase, Check. Stop at any step."
  },
  {
    title: "Who we work with",
    body: "Owner-led trades and service businesses in Northwest Indiana and Chicagoland. Based in Crown Point, Indiana."
  },
  {
    title: "What we believe",
    body: "Work goes quiet when nobody owns the next step. We put a name on it. A person still decides."
  }
];

export default function AboutPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="about-title"
        eyebrow="About"
        title={<>How we <em>work.</em></>}
        sub="We find the work that waits, and give it an owner."
        actions={
          <>
            <Link className="px-button" href="/stall-check">
              {primaryCta} <LineArrow />
            </Link>
            <Link className="px-button is-ghost" href="/intake">
              Book a call
            </Link>
          </>
        }
        aside={
          <dl className="px-facts">
            <div><dt>Based in</dt><dd>Crown Point, Indiana</dd></div>
            <div><dt>Serving</dt><dd>NWI, Chicagoland and remote</dd></div>
            <div><dt>Firms</dt><dd>Owner-led, 5–75 people</dd></div>
            <div><dt>First step</dt><dd>A free Stall Check</dd></div>
          </dl>
        }
      />
      <section className="px-section px-beliefs" aria-label="What we stand for">
        <div className="px-wrap">
          <ol className="px-cards is-3">
            {beliefs.map((item, index) => (
              <li className="px-card px-reveal" key={item.title} style={{ transitionDelay: `${index * 80}ms` }}>
                <span className="px-card-num" aria-hidden="true">0{index + 1}</span>
                <h2>{item.title}</h2>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="px-section px-fit" aria-labelledby="fit-title">
        <div className="px-wrap">
          <header className="px-head px-reveal">
            <p className="px-eyebrow">Fit</p>
            <h2 id="fit-title" className="px-title">Who we <em>help.</em></h2>
          </header>
          <div className="px-fit-grid">
            <div className="px-fit-col is-yes px-reveal">
              <h3>A good fit</h3>
              <ul>
                {goodFit.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="px-fit-col is-no px-reveal">
              <h3>Not yet</h3>
              <ul>
                {notYet.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <CheckBand location="about_footer" />
    </main>
  );
}
