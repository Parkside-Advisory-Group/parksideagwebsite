import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import sitemap from "../app/sitemap";
import robots from "../app/robots";
import { fieldNotes, publishedFieldNotes } from "../lib/field-notes";
import { createRouteMetadata } from "../lib/metadata";
import {
  absoluteUrl,
  createFieldNoteStructuredData,
  createOfferServiceNode,
  createSitewideStructuredData,
  fieldNoteAuthor,
  type JsonObject,
  type JsonValue,
  organizationId,
} from "../lib/structured-data";
import { offers } from "../lib/content";

function nodeOfType(graph: JsonValue[], type: string): JsonObject {
  const node = graph.find((value) => typeof value === "object" && value !== null &&
    !Array.isArray(value) && value["@type"] === type);
  assert.ok(node && typeof node === "object" && !Array.isArray(node), `${type} must exist`);
  return node;
}

test("sitemap covers every public page and published article, with a last-modified date", () => {
  const appDirectory = join(process.cwd(), "app");
  const routes: string[] = [];
  function visit(directory: string, route: string) {
    const entries = readdirSync(directory, { withFileTypes: true });
    if (entries.some((entry) => entry.name === "page.tsx")) routes.push(absoluteUrl(route || "/"));
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name !== "api" && !entry.name.startsWith("[")) {
        visit(join(directory, entry.name), `${route}/${entry.name}`);
      }
    }
  }
  visit(appDirectory, "");
  const entries = sitemap();
  const expected = [...routes, ...publishedFieldNotes().map((note) => absoluteUrl(`/field-notes/${note.slug}`))].sort();
  assert.deepEqual(entries.map((entry) => entry.url).sort(), expected);
  assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length);
  assert.ok(entries.every((entry) => entry.lastModified instanceof Date));
  assert.equal(entries.some((entry) => entry.url.endsWith("indiana-ai-readiness-small-business-starting-point")), false);
  assert.equal(robots().sitemap, absoluteUrl("/sitemap.xml"));
});

test("article metadata identifies the author, publication date, canonical and accessible preview", () => {
  for (const note of fieldNotes) {
    const metadata = createRouteMetadata({
      title: note.title,
      description: note.description,
      path: `/field-notes/${note.slug}`,
      article: {
        publishedTime: note.date,
        modifiedTime: note.updated ?? note.date,
        author: fieldNoteAuthor,
        section: note.category,
      },
    });
    assert.equal(metadata.alternates?.canonical, absoluteUrl(`/field-notes/${note.slug}`));
    const openGraph = metadata.openGraph;
    assert.ok(openGraph && "type" in openGraph && openGraph.type === "article");
    assert.equal(openGraph.publishedTime, note.date);
    assert.equal(openGraph.modifiedTime, note.updated ?? note.date);
    assert.deepEqual(openGraph.authors, [fieldNoteAuthor.url]);
    assert.equal(openGraph.section, note.category);
    assert.ok(JSON.stringify(metadata.twitter).includes('"alt":'));
    assert.ok(JSON.stringify(metadata.twitter).includes("https://parksideag.com/opengraph-image"));
    assert.equal(JSON.stringify(metadata).includes("Make room for what matters"), false);
  }
  assert.deepEqual(createRouteMetadata({ title: "Parkside Advisory Group", description: "Example", path: "/" }).title,
    { absolute: "Parkside Advisory Group" });
});

test("article graph joins the visible author, page and complete breadcrumb without fabricated updates", () => {
  for (const note of fieldNotes) {
    const graph = createFieldNoteStructuredData(note)["@graph"];
    const article = nodeOfType(graph, "BlogPosting");
    const page = nodeOfType(graph, "WebPage");
    const breadcrumbs = nodeOfType(graph, "BreadcrumbList");
    assert.equal(article.headline, note.title);
    assert.equal(article.datePublished, note.date);
    assert.equal(article.dateModified, note.updated ?? note.date);
    assert.equal(article.image, absoluteUrl("/opengraph-image"));
    assert.equal(graph.some((value) => typeof value === "object" && value !== null && !Array.isArray(value) && value["@type"] === "Person"), false);
    assert.deepEqual(article.author, { "@id": organizationId });
    assert.equal(fieldNoteAuthor.name, "Parkside Advisory Group");
    assert.equal(fieldNoteAuthor.url, absoluteUrl("/about"));
    assert.deepEqual(article.mainEntityOfPage, { "@id": page["@id"] });
    assert.deepEqual(page.breadcrumb, { "@id": breadcrumbs["@id"] });
    assert.ok(Array.isArray(breadcrumbs.itemListElement));
    assert.equal(breadcrumbs.itemListElement.length, 3);
  }
});

test("the business is based in Crown Point, with a fixed Blueprint price and no profile links", () => {
  const graph = createSitewideStructuredData("info@parksideag.com")["@graph"];
  const service = nodeOfType(graph, "ProfessionalService");
  const serialized = JSON.stringify(graph);
  assert.deepEqual(service.provider, { "@id": organizationId });
  assert.deepEqual(service.address, {
    "@type": "PostalAddress",
    addressLocality: "Crown Point",
    addressRegion: "IN",
    addressCountry: "US",
  });
  assert.equal(serialized.includes("streetAddress"), false);
  assert.equal(serialized.includes("sameAs"), false);
  assert.equal(serialized.includes("\"Person\""), false);
  assert.equal(serialized.includes("founder"), false);
  assert.equal(/from \$1,500/i.test(serialized), false);
  assert.match(serialized, /Northwest Indiana and Chicagoland/);
  assert.match(serialized, /"minPrice":1500,"maxPrice":3000/);
  assert.match(serialized, /"minPrice":4000,"maxPrice":8000/);
  for (const offer of offers) {
    const node = createOfferServiceNode(offer, "/pricing") as JsonObject;
    assert.deepEqual(node.audience, { "@type": "Audience", audienceType: offer.bestFor });
    assert.match(JSON.stringify(node.areaServed), /Northwest Indiana and Chicagoland/);
  }
});

test("About and the footer name Crown Point and carry no profile link or years figure", () => {
  const about = readFileSync(join(process.cwd(), "app/about/page.tsx"), "utf8");
  const footer = readFileSync(join(process.cwd(), "components/Footer.tsx"), "utf8");
  assert.match(about, /Based in Crown Point, Indiana/);
  assert.match(footer, /Crown Point, Indiana/);
  assert.equal(/linkedin/i.test(about + footer), false);
  assert.equal(/\d+\+?\s*years/i.test(about), false);
});

test("privacy page is final and names Vercel, Supabase, and Resend", () => {
  const source = readFileSync(join(process.cwd(), "app/privacy/page.tsx"), "utf8");
  assert.equal(/draft/i.test(source), false);
  assert.match(source, /The site runs on Vercel/);
  assert.match(source, /stored in Supabase/);
  assert.match(source, /through Resend/);
  assert.match(source, /We keep intake records for 24 months, then delete them/);
  assert.match(source, /within 30 days/);
  assert.match(source, /title: "Privacy"/);
  const description = source.match(/const description =\n  "([^"]+)";/);
  assert.ok(description);
  assert.equal(description[1].toLowerCase().includes("draft"), false);
  assert.ok(description[1].length >= 120 && description[1].length <= 155, String(description[1].length));
});

test("use case and field note titles are sentence case, within 60 characters, and name the place", () => {
  const useTitle = "Use cases for NWI and Chicagoland firms | Parkside";
  const noteTitle = "Field notes on follow-up and handoffs | Parkside";
  assert.ok(useTitle.length <= 60);
  assert.ok(noteTitle.length <= 60);
  assert.equal(useTitle, useTitle.charAt(0).toUpperCase() + useTitle.slice(1));
  const useCases = readFileSync(join(process.cwd(), "app/use-cases/page.tsx"), "utf8");
  const notes = readFileSync(join(process.cwd(), "app/field-notes/page.tsx"), "utf8");
  assert.match(useCases, /title: "Use cases for NWI and Chicagoland firms"/);
  assert.match(notes, /title: "Field notes on follow-up and handoffs"/);
  for (const source of [useCases, notes]) {
    const description = source.match(/const description =\n  "([^"]+)";/);
    assert.ok(description);
    assert.ok(description[1].length >= 120 && description[1].length <= 155, description[1]);
    assert.match(description[1], /Northwest Indiana and Chicagoland/);
  }
});
