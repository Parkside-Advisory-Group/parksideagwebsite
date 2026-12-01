import { ogContentType, ogSize, renderOgCard } from "../../lib/open-graph-card";

export const alt = "Parkside Advisory Group: See the risk before you automate.";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard("See the risk\nbefore you automate.");
}
