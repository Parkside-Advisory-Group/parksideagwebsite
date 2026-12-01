import { ogContentType, ogSize, renderOgCard } from "../../lib/open-graph-card";

export const alt = "Parkside Advisory Group: Three steps. Stop at any one.";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpenGraphImage() {
  return renderOgCard("Three steps.\nStop at any one.");
}
