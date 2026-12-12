import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/JsonLd";
import { Reveal } from "../../components/owned/Reveal";
import { PageHero } from "../../components/owned/PageHero";
import { CheckBand } from "../../components/owned/Sections";
import { LineArrow } from "../../components/LineArrow";
import { publishedFieldNotes } from "../../lib/field-notes";
import { createRouteMetadata } from "../../lib/metadata";
import { createPageBreadcrumbItems, createPageStructuredData, siteUrl } from "../../lib/structured-data";

const description =
  "Notes on follow-up, estimates, and handoffs for firms in Northwest Indiana and Chicagoland, and where that work still stalls.";

export const metadata: Metadata = createRouteMetadata({
  title: "Field notes on follow-up and handoffs",
  description,
  path: "/field-notes"
});

const notes = publishedFieldNotes();
const structuredData = createPageStructuredData({
  id: `${siteUrl}/field-notes#webpage`,
  path: "/field-notes",
  name: "Field notes on follow-up and handoffs",
  description,
  breadcrumbItems: createPageBreadcrumbItems("Field notes", "/field-notes"),
});

export default function FieldNotesPage() {
  return (
    <main className="px-page">
      <JsonLd data={structuredData} />
      <Reveal />
      <PageHero
        id="notes-title"
        eyebrow="Field Notes"
        title={<>Notes from <em>the work.</em></>}
        sub="Follow-up, estimates, reporting and handoffs."
      />
      <section className="px-section" aria-label="All notes">
        <div className="px-wrap">
          <ol className="px-cards is-3">
            {notes.map((note, index) => (
              <li className="px-card is-note px-reveal" key={note.slug} style={{ transitionDelay: `${(index % 3) * 80}ms` }}>
                <span className="px-card-kicker">{note.category}</span>
                <h2>
                  <Link href={`/field-notes/${note.slug}`}>{note.title}</Link>
                </h2>
                <p>{note.description}</p>
                <p className="px-card-meta">
                  <span>{note.date}</span>
                  <span>{note.readTime}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CheckBand location="field_notes_footer" />
    </main>
  );
}
