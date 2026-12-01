import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { contactEmail } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

const description =
  "Draft. Parkside keeps your name, email, and workflow notes for 24 months so we can reply. We do not sell them. Questions go to info@parksideag.com.";

export const metadata: Metadata = createRouteMetadata({
  title: "Privacy, a draft",
  description,
  path: "/privacy",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/privacy#webpage`,
  path: "/privacy",
  name: "Privacy, a draft",
  description,
  breadcrumbItems: createPageBreadcrumbItems("Privacy", "/privacy"),
});

export default function PrivacyPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <section className="page-hero">
        <div className="container" style={{ maxWidth: 850 }}>
          <p className="eyebrow">Draft</p>
          <h1 className="page-title">Privacy</h1>
          <p className="lede">
            This page is a draft. It says what we collect on this site and how long we keep it. It is not a finished
            policy.
          </p>
          <div className="panel" style={{ marginTop: 34 }}>
            <h2>What you send</h2>
            <p>
              The intake form asks for your name, email, phone if you add it, business name, and a description of one
              workflow. Extra fields are optional. Do not send passwords, keys, or login details.
            </p>
            <h2>Why we keep it</h2>
            <p>
              We use it to reply, to see whether the work is a fit, and to prepare for a conversation. We do not sell
              it.
            </p>
            <h2>How long</h2>
            <p>We keep intake records for 24 months, then delete them.</p>
            <h2>Questions</h2>
            <p>
              Email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
