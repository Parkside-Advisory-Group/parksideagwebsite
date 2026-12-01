import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** Type-only social card. The mark is the existing on-dark logo, unchanged. */
export async function renderOgCard(headline: string, detail = "Free Snapshot · Security Check · Blueprint") {
  const [font, mark] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/Newsreader-Regular.ttf")),
    readFile(join(process.cwd(), "public/brand/marks/parkside-mark-on-dark.svg")),
  ]);
  const lines = headline.split("\n");
  const markSrc = `data:image/svg+xml;base64,${mark.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          background: "#7a1f2b",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#F6F1E8",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          {/* ImageResponse only paints a plain img. next/image is not available here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={markSrc} width={96} height={96} alt="" />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              fontFamily: "Newsreader",
              fontSize: 26,
              lineHeight: 1.35,
            }}
          >
            <div>Parkside Advisory Group</div>
            <div>Northwest Indiana / Chicagoland</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Newsreader",
            fontSize: lines.length > 1 ? 76 : 64,
            lineHeight: 1.02,
            letterSpacing: "-0.035em",
            maxWidth: 980,
          }}
        >
          {lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Newsreader", fontSize: 28 }}>
          <div>{detail}</div>
          <div>5–75 person firms</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [{ name: "Newsreader", data: font, style: "normal", weight: 400 }],
    },
  );
}
