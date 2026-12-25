import Image from "next/image";
import { Art } from "@/components/site/Art";
import { KineticText } from "@/components/motion/KineticText";
import { css, tonesFor } from "@/lib/smoke";
import type { Agent } from "@/lib/valorant";
import { Smoke } from "./Smoke";

/** Profile opener, in the smoke of the agent the player picks most. */
export function PlayerHero({ agent, name, tag, tier, icon, children }: { agent: Agent; name: string; tag: string; tier: string; icon: string; children: React.ReactNode }) {
  const t = tonesFor(agent);
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden" style={{ background: css(t[1]) }}>
      <Smoke tones={t} />
      <div aria-hidden className="absolute inset-x-0 top-[26%] h-[70%] opacity-60 lg:left-[38%] lg:right-[-6%] lg:top-[2%] lg:h-[126%] lg:opacity-100">
        <Art decoding="sync" src={agent.portrait} alt="" fill priority sizes="(max-width:767px) 66vw, 70vw" className="object-contain" />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5" style={{ background: `linear-gradient(to top, ${css(t[0], 0.95)}, transparent)` }} />
      <div className="wrap relative pt-8 md:pt-12">
        <p className="inline-block bg-cash px-4 py-2 font-bold text-ink">Demo profile. This player and these numbers are made up.</p>
        <KineticText rest={108} max={135} className="d mt-6 whitespace-nowrap leading-[.9]" style={{ fontSize: `min(15rem, ${(80 / (Math.max(name.length, 4) * 0.75)).toFixed(1)}vw)` }}>{name}</KineticText>
        <p className="mt-1 text-2xl">{tag}</p>
      </div>
      <div className="wrap relative flex flex-col gap-8 pb-10 md:pb-14">
        <p className="flex items-center gap-5"><Image src={icon} alt="" width={256} height={256} className="size-24 md:size-32" /><span className="d text-3xl md:text-6xl">{tier}</span></p>
        {children}
      </div>
    </section>
  );
}
