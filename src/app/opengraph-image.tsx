import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "rivals.gg: every contestant in THE FINALS, ranked";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await fetch(new URL("./fonts/og-display.ttf", import.meta.url)).then((r) => r.arrayBuffer());
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#E5142D", color: "#fff", padding: 64, fontFamily: "Anybody" }}>
        <div style={{ fontSize: 44 }}>rivals.gg</div>
        <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: "-0.02em" }}>Every contestant in THE FINALS, ranked</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anybody", data: font, weight: 800 }] },
  );
}
