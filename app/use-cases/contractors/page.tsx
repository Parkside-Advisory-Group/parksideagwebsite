import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../../components/JsonLd";
import { Reveal } from "../../../components/owned/Reveal";
import { PageHero } from "../../../components/owned/PageHero";
import { CheckBand } from "../../../components/owned/Sections";
import { LineArrow } from "../../../components/LineArrow";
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
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="contractors-title"
        eyebrow="Contractors"
        title={<>The handoff is <em>the leak.</em></>}
        sub="The work is in the field. The stall is the trip back to the office."
        actions={
          <Link className="px-button" href="/stall-check">
            {primaryCta} <LineArrow />
          </Link>
        }
        aside={
          <figure className="px-ticket" aria-label="Illustrative: one missed call, overnight">
            <figcaption>
              <span>One missed call</span>
              <span>Illustrative</span>
            </figcaption>
            <ol>
              <li data-tone="warn">
                <time>6:42 PM</time>
                <strong>Call missed</strong>
                <span>Crew on a roof. No owner.</span>
              </li>
              <li>
                <time>7:55 AM</time>
                <strong>Owner named</strong>
                <span>The office lead has the callback.</span>
              </li>
              <li data-tone="good">
                <time>9:10 AM</time>
                <strong>Estimate booked</strong>
                <span>A person made the call.</span>
              </li>
            </ol>
          </figure>
        }
      >
        <div className="px-wrap">
          <ul className="px-trades" aria-label="Trades we work with">
            {["Roofing", "HVAC", "Plumbing", "Electrical", "Remodeling"].map((trade) => (
              <li key={trade}>{trade}</li>
            ))}
          </ul>
        </div>
      </PageHero>
      <section className="px-section" aria-labelledby="stalls-title">
        <div className="px-wrap">
          <header className="px-head px-reveal">
            <p className="px-eyebrow">Not a client result</p>
            <h2 id="stalls-title" className="px-title">Three stalls <em>we see.</em></h2>
            <p className="px-sub">A great crew can still lose the next job between the truck and the desk.</p>
          </header>
          <ol className="px-cards is-3">
            {stalls.map((stall, index) => (
              <li className="px-card px-reveal" key={stall.title} style={{ transitionDelay: `${index * 80}ms` }}>
                <span className="px-card-num" aria-hidden="true">0{index + 1}</span>
                <h3>{stall.title}</h3>
                <p>{stall.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="px-section px-night px-path" aria-labelledby="path-title">
        <div className="px-wrap">
          <header className="px-head px-reveal">
            <p className="px-eyebrow light">Illustrative example · Not a client result</p>
            <h2 id="path-title" className="px-title">A missed call, <em>then a callback.</em></h2>
            <p className="px-sub">One after-hours call. By morning it has an owner.</p>
          </header>
          <ol className="px-steps px-reveal">
            {example.map((item) => (
              <li key={item.step}>
                <span>{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
          <p className="px-path-note px-reveal">
            Owner-led firms, 5–75 people. One workflow first. No passwords.
          </p>
        </div>
      </section>
      <CheckBand location="contractors_footer" />
    </main>
  );
}
