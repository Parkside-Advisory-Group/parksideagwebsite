import { ogContentType, ogSize, renderOgCard } from "../../lib/open-graph-card";

export const alt = "Parkside Advisory Group: A plan for one workflow.";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard("A plan for\none workflow.");
}
