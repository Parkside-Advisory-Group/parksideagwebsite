import type { MetadataRoute } from "next";
import { publishedFieldNotes } from "../lib/field-notes";

const revised = new Date("2026-12-09");
import { absoluteUrl } from "../lib/structured-data";

const routes = [
  "/",
  "/stall-check",
  "/method",
  "/pricing",
  "/blueprint",
  "/security-check",
  "/use-cases",
  "/use-cases/contractors",
  "/field-notes",
  "/about",
  "/intake",
  "/privacy"
];

export default function sitemap(): MetadataRoute.Sitemap {
  const routeEntries = routes.map((route) => ({
    url: absoluteUrl(route),
    lastModified: revised,
  }));

  const fieldNoteEntries = publishedFieldNotes().map((note) => ({
    url: absoluteUrl(`/field-notes/${note.slug}`),
    lastModified: new Date(note.updated ?? note.date),
  }));

  return [...routeEntries, ...fieldNoteEntries];
}
