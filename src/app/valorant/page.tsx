import type { Metadata } from "next";
import { AgentStage } from "@/components/valorant/AgentStage";
import { Doors } from "@/components/valorant/Doors";
import { VALORANT } from "@/lib/valorant";

export const metadata: Metadata = { title: "VALORANT agents", description: "Every VALORANT agent and ability, plus damage by distance for every weapon and callouts for every map." };

export default function Valorant({ searchParams }: { searchParams: { agent?: string } }) {
  const { agents, weapons, maps } = VALORANT;
  return (
    <>
      <AgentStage agents={agents} start={agents.find((a) => a.id === searchParams.agent)?.id ?? "jett"} />
      <Doors guns={["vandal", "operator", "phantom"].map((id) => weapons.find((w) => w.id === id)!).filter(Boolean)} maps={maps} />
    </>
  );
}
