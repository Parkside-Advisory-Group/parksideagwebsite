import type { Metadata } from "next";

import { absoluteUrl } from "./structured-data";

const siteName = "Parkside Advisory Group";
const titleSuffix = "Parkside";
const defaultImageAlt = "Parkside Advisory Group: Most work isn't lost. It stalls.";

interface RouteMetadataInput {
  title: string;
  description: string;
  path: string;
  imageAlt?: string;
  article?: {
    publishedTime: string;
    modifiedTime?: string;
    author: { name: string; url: string };
    section: string;
  };
}

/** Builds route-specific metadata for canonical, Open Graph, and Twitter previews. */
export function createRouteMetadata(input: RouteMetadataInput): Metadata {
  const url = absoluteUrl(input.path);
  const title = input.path === "/" ? input.title : `${input.title} | ${titleSuffix}`;
  const imagePath = ["/services", "/security-check", "/blueprint", "/about"].includes(input.path)
    ? `${input.path}/opengraph-image`
    : "/opengraph-image";
  const imageAlt = input.imageAlt ?? defaultImageAlt;

  return {
    title: input.path === "/" ? { absolute: input.title } : input.title,
    description: input.description,
    ...(input.article ? { authors: [input.article.author] } : {}),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description: input.description,
      url,
      siteName,
      images: [
        {
          url: absoluteUrl(imagePath),
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
      locale: "en_US",
      ...(input.article
        ? {
            type: "article" as const,
            publishedTime: input.article.publishedTime,
            modifiedTime: input.article.modifiedTime,
            authors: [input.article.author.url],
            section: input.article.section,
          }
        : { type: "website" as const }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: input.description,
      images: [{ url: absoluteUrl(imagePath), alt: imageAlt }],
    },
  };
}
