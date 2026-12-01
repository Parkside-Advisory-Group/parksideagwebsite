import { ogContentType, ogSize, renderOgCard } from "../lib/open-graph-card";

export const alt = "Parkside Advisory Group: Most work isn’t lost. It stalls.";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard("Most work isn’t lost.\nIt stalls.");
}
