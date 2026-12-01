import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { LineArrow } from "../../components/LineArrow";
import { BookingLink } from "../../components/BookingLink";
import { goodFit, notYet } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import {
  createPageBreadcrumbItems,
  createPageStructuredData,
  createPersonNode,
  organizationId,
  referenceNode,
  siteUrl
} from "../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Anthony Mora, founder, for NWI firms",
  description:
    "Anthony Mora helps owner-led firms in Northwest Indiana and Chicagoland find the work that waits and give it an owner.",
  path: "/about"
});

const profileUrl = "https://www.linkedin.com/in/anthonymora1/";

const anthonyMoraPerson = createPersonNode({
  id: `${siteUrl}/about#anthony-mora`,
  name: "Anthony Mora",
  jobTitle: "Founder",
  url: `${siteUrl}/about`,
  sameAs: [profileUrl],
  knowsAbout: ["Workflow automation", "Project controls", "Reporting", "Follow-up"]
});

const structuredData = createPageStructuredData({
  pageType: "AboutPage",
  id: `${siteUrl}/about#aboutpage`,
  path: "/about",
  name: "About Parkside Advisory Group",
  description: "Anthony Mora helps owner-led firms give waiting work an owner.",
  breadcrumbItems: createPageBreadcrumbItems("About", "/about"),
  about: [referenceNode(organizationId), referenceNode(`${siteUrl}/about#anthony-mora`)],
  mainEntity: referenceNode(`${siteUrl}/about#anthony-mora`),
  extraNodes: [anthonyMoraPerson]
});

export default function AboutPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero">
        <div className="container split">
          <div>
            <p className="eyebrow">About</p>
            <h1 className="page-title">Anthony Mora.</h1>
          </div>
          <div>
            <p className="lede">I help owner-led firms find the work that waits, and give it an owner.</p>
            <p>I come from operations: schedules, costs, and handoffs that have to keep moving.</p>
            <p>
              Parkside is a young firm. The examples here are illustrations and are labeled that way. Early clients work
              with me directly.
            </p>
            <p>Northwest Indiana, Chicagoland, and remote.</p>
            <div className="button-row">
              <Link className="btn" href="/intake">
                Talk to Anthony
              </Link>
              <BookingLink className="btn ghost" />
            </div>
            <p>A free Snapshot. One workflow.</p>
          </div>
        </div>
      </section>
      <section className="section">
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
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <a className="btn ghost" href={profileUrl} rel="noreferrer" target="_blank">
            LinkedIn <span aria-hidden="true"><LineArrow /></span>
          </a>
        </div>
      </section>
    </main>
  );
}
