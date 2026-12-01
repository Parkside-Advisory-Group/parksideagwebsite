import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../../components/JsonLd";
import { TradePhoto } from "../../../components/TradePhoto";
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
    <main className="contractors-page">
      <JsonLd data={structuredData} />
      <section className="contractors-hero">
        <TradePhoto
          className="page-hero-photo"
          name="van"
          alt="A white work van parked on a city street."
          width={1400}
          height={928}
          priority
        />
        <div className="page-hero-shade" aria-hidden="true" />
        <p className="eyebrow">Contractors</p>
        <h1>The handoff is <em>the leak.</em></h1>
        <p className="lede">
          Roofing, HVAC, plumbing, electrical, and remodeling shops in Northwest Indiana and Chicagoland. The work is
          in the field. The stall is usually the handoff back to the office.
        </p>
        <Link className="btn" href="/intake">
          {primaryCta}
        </Link>
      </section>

      <section className="contractors-stalls" aria-labelledby="stalls-title">
        <h2 id="stalls-title">Three stalls we see in the trades.</h2>
        <p>
          This is the shape of the work, not a client result. A crew can be excellent and still lose the next job in
          the gap between the truck and the desk.
        </p>
        <ol>
          {stalls.map((stall, index) => (
            <li key={stall.title}>
              <span>0{index + 1}</span>
              <div>
                <h3>{stall.title}</h3>
                <p>{stall.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="contractors-path" aria-labelledby="path-title">
        <p className="eyebrow">Illustrative example</p>
        <h2 id="path-title">A missed call, then a callback.</h2>
        <p>Not a client result. One after-hours call. The next morning it has an owner.</p>
        <ol>
          {example.map((item) => (
            <li key={item.step}>
              <span>{item.step}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p>
          Parkside works with owner-led firms of 5–75 people. The service area is Northwest Indiana and Chicagoland,
          and remote when the work allows it. We start with one workflow: the missed call, the quiet estimate, or the
          note that never makes it back. No passwords, and no promise that a tool will fix a missing owner.
        </p>
        <Link className="btn" href="/intake">
          {primaryCta}
        </Link>
      </section>
    </main>
  );
}
