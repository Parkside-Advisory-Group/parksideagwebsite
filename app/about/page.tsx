import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { BookingLink } from "../../components/BookingLink";
import { ScenePhoto } from "../../components/ScenePhoto";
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
    title: "How we work",
    body: "A free Snapshot on one workflow. A Blueprint when you want it written down. A Build inside the tools you already use. Stop at any step."
  },
  {
    title: "Who we work with",
    body: "Owner-led trades and service businesses in Northwest Indiana and Chicagoland."
  },
  {
    title: "What we believe",
    body: "Work goes quiet when nobody owns the next step. We put a name on it. A person still decides."
  }
];

export default function AboutPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero dark-band cine-page-hero">
        <ScenePhoto
          className="page-hero-photo"
          name="office-dusk"
          alt=""
          width={2400}
          height={1350}
          priority
          fill
        />
        <div className="page-hero-shade" aria-hidden="true" />
        <div className="container split">
          <div>
            <p className="eyebrow">About</p>
            <h1 className="page-title">How we <em>work.</em></h1>
          </div>
          <div>
            <p className="lede">
              We help owner-led trades and service businesses in Northwest Indiana and Chicagoland find the work that
              waits, and give it an owner.
            </p>
            <p>Based in Crown Point, Indiana. Northwest Indiana, Chicagoland, and remote.</p>
            <div className="button-row">
              <Link className="btn" href="/intake">
                {primaryCta}
              </Link>
              <BookingLink className="btn ghost" />
            </div>
            <p>A free Snapshot. One workflow.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container belief-grid">
          {beliefs.map((item) => (
            <article className="card" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section section-follow">
        <div className="container guardrail-layout">
          <div>
            <h2 className="section-title">A good fit</h2>
            <ul className="audit-checklist">
              {goodFit.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="section-title">Not yet</h2>
            <ul className="audit-checklist">
              {notYet.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
