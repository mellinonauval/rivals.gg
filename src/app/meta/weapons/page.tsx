import type { Metadata } from "next";
import { MetaHeader } from "@/components/meta/MetaHeader";
import { TierList } from "@/components/meta/TierList";

export const metadata: Metadata = { title: "Weapons", description: "A tier list for THE FINALS with damage by distance for every weapon." };

export default function WeaponsPage() {
  return (
    <>
      <MetaHeader title="Weapons">Read the name first: narrow lettering is a Light weapon, normal is Medium, wide is Heavy.</MetaHeader>
      <TierList />
    </>
  );
}
