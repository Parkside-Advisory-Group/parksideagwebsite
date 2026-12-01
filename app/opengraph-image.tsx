import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Parkside Advisory Group: Most work isn't lost. It stalls.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const font = await readFile(join(process.cwd(), "app/fonts/Newsreader-Regular.ttf"));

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
          padding: "84px 88px",
          color: "#F6F1E8",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Newsreader",
            fontSize: 84,
            lineHeight: 1.02,
            letterSpacing: "-0.035em",
          }}
        >
          {"Most work isn't lost."}
          <br />
          It stalls.
        </div>
        <div style={{ fontFamily: "Newsreader", fontSize: 26, letterSpacing: "-0.01em" }}>
          Parkside Advisory Group · Northwest Indiana / Chicagoland
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Newsreader", data: font, style: "normal", weight: 400 }],
    },
  );
}
