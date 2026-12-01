import { ogContentType, ogSize, renderOgCard } from "../../lib/open-graph-card";

export const alt = "Parkside Advisory Group: How we work.";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard("How we work.");
}