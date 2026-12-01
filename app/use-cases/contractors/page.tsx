import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../../components/JsonLd";
import { primaryCta } from "../../../lib/content";
import { createRouteMetadata } from "../../../lib/metadata";
import { createPageStructuredData, siteUrl } from "../../../lib/structured-data";

export const metadata: Metadata = createRouteMetadata({
  title: "Contractors in NWI and Chicagoland",
  description:
    "Where roofing, HVAC, plumbing, electrical, and remodeling work stalls between the truck and the office in Northwest Indiana and Chicagoland. An illustrative example, not a client result.",
  path: "/use-cases/contractors",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/use-cases/contractors#webpage`,
  path: "/use-cases/contractors",
  name: "Workflow help for contractors",
  description: "An illustrative look at calls, estimates, and field notes. Not a client result.",
  breadcrumbItems: [
    { name: "Home", path: "/" },
    { name: "Use cases", path: "/use-cases" },
    { name: "Contractors", path: "/use-cases/contractors" },
  ],
});

const stalls = [
  {
    title: "The missed call after 5 PM",
    body: "The phone rings while the crew is on a roof or under a house. The message lands in a shared inbox. By morning nobody can say who was supposed to call back.",
  },
  {
    title: "The estimate with no follow-up date",
    body: "The price goes out. Then it sits. There is no date, no owner, and no place that shows which estimates are still open.",
  },
  {
    title: "The field note that never reaches the office",
    body: "The detail lives in a text, a photo, or someone's memory. The office finds out when a customer asks, or not at all.",
  },
];

const example = [
  { step: "01", title: "Missed call", body: "A homeowner calls after hours. The message has no owner." },
  { step: "02", title: "Callback", body: "The next morning one person is named to call back." },
  { step: "03", title: "Estimate scheduled", body: "A date is on the job. A person still makes the call." },
];

export default function ContractorsPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Contractors</p>
          <h1 className="page-title">The handoff is the leak.</h1>
          <p className="lede">
            Roofing, HVAC, plumbing, electrical, and remodeling shops in Northwest Indiana and Chicagoland. The work
            is in the field. The stall is usually the handoff back to the office.
          </p>
          <div className="button-row">
            <Link className="btn" href="/intake">
              {primaryCta}
            </Link>
            <Link className="btn ghost" href="/opportunity-estimator?workflow=estimate-follow-up&impact=high-impact">
              Check estimate follow-up
            </Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <h2 className="section-title">Three stalls we see in the trades.</h2>
          <p>
            This is the shape of the work, not a client result. A crew can be excellent and still lose the next job
            in the gap between the truck and the desk. The customer does not see the handoff. They see a slow call
            back, an estimate that goes quiet, or a detail the office never heard.
          </p>
          <div className="grid-3" style={{ marginTop: 28 }}>
            {stalls.map((stall) => (
              <article className="card" key={stall.title}>
                <h3>{stall.title}</h3>
                <p>{stall.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--cream-deep)" }}>
        <div className="container">
          <p className="eyebrow">Illustrative example</p>
          <h2 className="section-title">A missed call, then a callback.</h2>
          <p className="lede">Not a client result.</p>
          <p>
            One after-hours call. The next morning it has an owner. The estimate gets a date. Nothing here is a
            result we are claiming for a real shop. It is the path, so you can see where a person still decides.
          </p>
          <ol className="audit-checklist">
            {example.map((item) => (
              <li key={item.step}>
                <strong>{item.title}.</strong> {item.body}
              </li>
            ))}
          </ol>
          <p>
            Parkside works with owner-led firms of 5–75 people. The service area is Northwest Indiana and
            Chicagoland, and remote when the work allows it. We start with one workflow: the missed call, the quiet
            estimate, or the note that never makes it back. You tell us how it is handled today. You get where it
            stalls and the first fix. If it is not a fit, we say so. No passwords, and no promise that a tool will
            fix a missing owner.
          </p>
          <p>
            The longer estimate example, the one that goes quiet and then gets an owner, is on the homepage. It is
            labeled the same way.
          </p>
          <div className="button-row">
            <Link className="btn" href="/intake">
              {primaryCta}
            </Link>
            <Link className="atelier-text-link" href="/#teardown">
              See the homepage example
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
