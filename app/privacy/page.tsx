import type { Metadata } from "next";
import { JsonLd } from "../../components/JsonLd";
import { PageHero } from "../../components/owned/PageHero";
import { contactEmail } from "../../lib/content";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

const description =
  "Parkside keeps your name, email, and workflow notes for 24 months so we can reply. We do not sell them. Questions go to info@parksideag.com.";

const privacyUpdated = "December 1, 2026";

export const metadata: Metadata = createRouteMetadata({
  title: "Privacy",
  description,
  path: "/privacy",
});

const structuredData = createPageStructuredData({
  id: `${siteUrl}/privacy#webpage`,
  path: "/privacy",
  name: "Privacy",
  description,
  breadcrumbItems: createPageBreadcrumbItems("Privacy", "/privacy"),
});

export default function PrivacyPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <PageHero
        id="privacy-title"
        eyebrow="Privacy"
        title={<>Your data, <em>plainly.</em></>}
        sub="What we collect, who handles it, and how long we keep it."
        size="lg"
      />
      <section className="px-section px-article">
        <div className="px-wrap px-prose">
          <h2>What you send</h2>
          <p>
            The intake form asks for your name, email, phone if you add it, business name, and a description of one
            workflow. Extra fields are optional. Do not send passwords, keys, or login details.
          </p>
          <h2>Who handles it</h2>
          <p>
            The site runs on Vercel. Vercel Web Analytics and Speed Insights count page views and load times without
            cookies or personal profiles. Form submissions are stored in Supabase and sent to us by email
            through Resend.
          </p>
          <h2>The Stall Check</h2>
          <p>Your Stall Check answers stay in your browser unless you send the form.</p>
          <h2>Why we keep it</h2>
          <p>We use it to reply, to see whether the work is a fit, and to prepare for a conversation. We do not sell it.</p>
          <h2>How long</h2>
          <p>We keep intake records for 24 months, then delete them.</p>
          <h2>Deleting your data</h2>
          <p>
            Email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> and we&apos;ll delete your record within 30 days.
          </p>
          <p className="px-card-meta">Last updated: {privacyUpdated}.</p>
        </div>
      </section>
    </main>
  );
}
