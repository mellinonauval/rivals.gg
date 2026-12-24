import { ImageResponse } from "next/og";
import { LOGO_RATIO, logoDataUri } from "@/lib/logo";
import { decodeName, getCareer, num, splitName } from "@/lib/finals";

export const runtime = "edge";
export const alt = "Player rank card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The card people see when a profile is pasted into Discord or X. */
export default async function Image({ params }: { params: { id: string } }) {
  const font = await fetch(new URL("../../../fonts/og-display.ttf", import.meta.url)).then((r) => r.arrayBuffer());
  const full = decodeName(params.id);
  const played = (await getCareer(full))?.filter((c) => c.entry) ?? [];
  const latest = played.at(-1);
  const { name } = splitName(latest?.entry?.name ?? full);
  const bars = played.slice(-12);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#E5142D", color: "#fff", padding: 64, fontFamily: "Anybody" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 36 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={logoDataUri()} height={52} width={52 * LOGO_RATIO} />
          <span>{latest ? `${latest.entry!.league}, Season ${latest.season}` : "THE FINALS"}</span>
        </div>
        <div style={{ fontSize: Math.min(170, 1050 / (Math.max(name.length, 4) * 0.86)), lineHeight: 1 }}>{name}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{ fontSize: 120, lineHeight: 1, color: "#FFC700" }}>{latest ? `#${num(latest.entry!.rank)}` : "Unranked"}</span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 150 }}>
            {bars.map((c) => (
              <div key={c.season} style={{ width: 30, height: Math.max(8, 150 * (1 - Math.log10(c.entry!.rank) / 4)), background: c === latest ? "#FFC700" : "#17122B" }} />
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anybody", data: font, weight: 800 }] },
  );
}
