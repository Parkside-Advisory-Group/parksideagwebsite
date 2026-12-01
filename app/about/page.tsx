import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { LineArrow } from "../../components/LineArrow";
import { BookingLink } from "../../components/BookingLink";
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
  title: "About",
  description: "Anthony Mora helps owner-led firms give waiting work an owner.",
  path: "/about"
});

const profileUrl = "https://www.linkedin.com/in/anthonymora1/";

const fit = ["Work that repeats every week", "Someone who can own the fix", "One recent job we can look at"];
const notAFit = [
  "You want a strategy deck, not a fix",
  "No one can own the change",
  "You'd need to send passwords (please don't)",
];

const anthonyMoraPerson = createPersonNode({
  id: `${siteUrl}/about#anthony-mora`,
  name: "Anthony Mora",
  jobTitle: "Consulting Partner",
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
            <p className="lede">I come from operations: schedules, costs, and handoffs that have to keep moving.</p>
            <p className="lede">
              Parkside is a young firm. The examples here are illustrations and are labeled that way. Early clients work
              with me directly.
            </p>
            <p className="lede">Northwest Indiana, Chicagoland, and remote.</p>
            <div className="button-row">
              <Link className="btn ghost" href="/intake">
                Talk to Anthony
              </Link>
              <BookingLink className="btn ghost" />
            </div>
            <p className="lede">A free Snapshot. One workflow.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container guardrail-layout">
          <div>
            <p className="eyebrow">A fit</p>
            <h2 className="section-title">A good fit</h2>
            <ul className="audit-checklist">
              {fit.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Not a fit</p>
            <h2 className="section-title">Not yet</h2>
            <ul className="audit-checklist">
              {notAFit.map((item) => (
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
