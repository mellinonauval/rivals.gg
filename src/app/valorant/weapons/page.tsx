import type { Metadata } from "next";
import { GunRange } from "@/components/valorant/GunRange";
import { VALORANT } from "@/lib/valorant";

export const metadata: Metadata = { title: "VALORANT weapons", description: "Damage, shots to kill and time to kill for every VALORANT weapon at any distance." };

export default function Weapons() {
  return (
    <>
      <h1 className="sr-only">VALORANT weapons</h1>
      <GunRange guns={VALORANT.weapons} target={VALORANT.agents.find((a) => a.name === "KAY/O") ?? VALORANT.agents[0]} />
    </>
  );
}
