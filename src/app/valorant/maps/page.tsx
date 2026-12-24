import type { Metadata } from "next";
import { MapAtlas } from "@/components/valorant/MapAtlas";
import { VALORANT } from "@/lib/valorant";

export const metadata: Metadata = { title: "VALORANT maps", description: "Every VALORANT map from above with its callouts." };

export default function Maps({ searchParams }: { searchParams: { map?: string } }) {
  const start = VALORANT.maps.find((m) => m.id === searchParams.map)?.id ?? "ascent";
  return (
    <>
      <h1 className="sr-only">VALORANT maps</h1>
      <MapAtlas maps={VALORANT.maps} start={start} />
    </>
  );
}
