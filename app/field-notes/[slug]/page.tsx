import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "../../../components/JsonLd";
import { Reveal } from "../../../components/owned/Reveal";
import { PageHero } from "../../../components/owned/PageHero";
import { CheckBand } from "../../../components/owned/Sections";
import { LineArrow } from "../../../components/LineArrow";
import { fieldNotes, getFieldNote } from "../../../lib/field-notes";
import { createRouteMetadata } from "../../../lib/metadata";
import { createFieldNoteStructuredData, fieldNoteAuthor } from "../../../lib/structured-data";

interface FieldNotePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return fieldNotes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({ params }: FieldNotePageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getFieldNote(slug);

  if (!note) {
    notFound();
  }

  return {
    ...createRouteMetadata({
      title: note.seoTitle,
      description: note.description,
      path: `/field-notes/${note.slug}`,
      article: {
        publishedTime: note.date,
        modifiedTime: note.updated ?? note.date,
        author: { name: fieldNoteAuthor.name, url: fieldNoteAuthor.url },
        section: note.category,
      },
    }),
    robots: note.published ? undefined : { index: false, follow: false },
  };
}

export default async function FieldNotePage({ params }: FieldNotePageProps) {
  const { slug } = await params;
  const note = getFieldNote(slug);

  if (!note) {
    notFound();
  }

  const articleStructuredData = createFieldNoteStructuredData(note);

  return (
    <main className="px-page">
      <JsonLd data={articleStructuredData} />
      <Reveal />
      <article>
        <PageHero id="note-title" eyebrow={note.category} title={note.title} sub={note.intro} size="lg">
          <div className="px-wrap">
            <p className="px-article-meta">
              <span>
                By <Link href="/about">{fieldNoteAuthor.name}</Link>
              </span>
              <time dateTime={note.date}>{note.date}</time>
              <span>{note.readTime}</span>
            </p>
          </div>
        </PageHero>
        <section className="px-section px-article">
          <div className="px-wrap px-prose">
            {note.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
            <aside className="px-takeaway">
              <p className="px-eyebrow">The short version</p>
              <p>{note.takeaway}</p>
            </aside>
          </div>
        </section>
      </article>
      <CheckBand location="field_note_footer" />
    </main>
  );
}
