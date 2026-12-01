import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "../../../components/JsonLd";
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
    <main>
      <JsonLd data={articleStructuredData} />
      <article>
        <section className="page-hero field-note-article-hero">
          <div className="container narrow-container">
            <p className="eyebrow">{note.category}</p>
            <h1 className="page-title">{note.title}</h1>
            <p className="lede">{note.intro}</p>
            <div className="field-note-meta article-meta">
              <span>By <Link href="/about">{fieldNoteAuthor.name}</Link></span>
              <time dateTime={note.date}>{note.date}</time>
              <span>{note.readTime}</span>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container article-body">
            {note.sections.map((section) => (
              <section className="article-section" key={section.heading}>
                <h2>{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}

            <aside className="article-takeaway">
              <p className="eyebrow">The short version</p>
              <p>{note.takeaway}</p>
            </aside>

            <div className="article-cta">
              <p>
                Want this looked at for your shop? <Link href="/intake">Book a free Snapshot.</Link>
              </p>
            </div>
          </div>
        </section>
      </article>
    </main>
  );
}
