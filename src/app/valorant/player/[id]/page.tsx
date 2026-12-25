import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Art } from "@/components/site/Art";
import { Roll } from "@/components/motion/Roll";
import { Reveal } from "@/components/motion/Reveal";
import { HitMap } from "@/components/valorant/HitMap";
import { PlayerHero } from "@/components/valorant/PlayerHero";
import { PlayerLookup } from "@/components/valorant/PlayerLookup";
import { DEMO, demoMatches } from "@/lib/valdemo";
import { acs, adr, buildProfile, hsRate, kd, tierIcon, tierName, winRate } from "@/lib/valstats";
import { VALORANT } from "@/lib/valdata";
import { valPlayerHref } from "@/lib/valorant";
import { decodeName, splitName } from "@/lib/finals";

interface Props { params: { id: string } }
const isDemo = (name: string, tag: string) => name.toLowerCase() === DEMO.name.toLowerCase() && tag.toLowerCase() === `#${DEMO.tag.toLowerCase()}`;

export function generateMetadata({ params }: Props): Metadata {
  const { name, tag } = splitName(decodeName(params.id));
  return { title: `${name}${tag} in VALORANT`, robots: { index: false } };
}

export default function Player({ params }: Props) {
  const { name, tag } = splitName(decodeName(params.id));
  if (!isDemo(name, tag)) {
    return (
      <div className="bg-ink text-white">
        <div className="wrap grid items-end gap-12 py-24 lg:min-h-[70svh] lg:grid-cols-2">
          <div>
            <h1 className="d text-[clamp(2.2rem,5.4vw,6rem)] [overflow-wrap:anywhere]">{name}<span className="text-haze">{tag}</span> hasn’t linked an account</h1>
            <p className="mt-6 max-w-[50ch] text-xl text-haze">Riot lets us show VALORANT stats only for players who sign in and agree to it. Account linking opens once Riot approves rivals.gg.</p>
            <p className="mt-6 text-xl"><Link href={valPlayerHref(DEMO.name, DEMO.tag)} className="link">See what a linked profile looks like</Link></p>
          </div>
          <PlayerLookup />
        </div>
      </div>
    );
  }

  const p = buildProfile(DEMO.puuid, demoMatches());
  const main = p.agents[0];
  const best = Math.max(...p.matches.map((m) => acs(m.line)));
  const facts = [["Combat score", acs(p.total).toFixed(0)], ["K/D", kd(p.total).toFixed(2)], ["Win rate", `${winRate(p.total).toFixed(0)}%`], ["Headshots", `${hsRate(p.total).toFixed(0)}%`]] as const;

  return (
    <div className="bg-[#120E22] text-white">
      <PlayerHero agent={main.agent} name={name} tag={tag} tier={tierName(p.tier)} icon={tierIcon(p.tier)}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:flex md:gap-14">
          {facts.map(([k, v]) => (
            <div key={k}><dd className="d text-5xl [font-stretch:88%] md:text-[clamp(3.4rem,5.4vw,6.4rem)]"><Roll value={v} /></dd><dt className="mt-1 text-lg">{k}</dt></div>
          ))}
        </dl>
      </PlayerHero>

      <section className="wrap py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="d text-[clamp(2rem,4.4vw,5rem)]">Last {p.matches.length} matches</h2>
          <p className="text-lg text-haze"><span className="mr-2 inline-block size-3 bg-cash" />won <span className="ml-4 mr-2 inline-block size-3 bg-white/25" />lost. Height is combat score.</p>
        </div>
        <ol className="mt-10 flex h-64 items-end gap-1 md:h-80 md:gap-2">
          {[...p.matches].reverse().map((m) => (
            <li key={m.id} className="group relative flex h-full flex-1 items-end" title={`${m.map?.name}, ${m.ours} to ${m.theirs}, ${acs(m.line).toFixed(0)} combat score`}>
              <span className={`relative w-full overflow-hidden ${m.won ? "bg-cash" : "bg-white/25"}`} style={{ height: `${(acs(m.line) / best) * 100}%` }}>
                {m.agent && <Image src={m.agent.icon} alt="" width={96} height={96} className="absolute inset-x-0 bottom-0 w-full opacity-90" />}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-ink">
        <div className="wrap grid grid-cols-1 gap-16 py-16 md:py-24 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-24">
          <Reveal>
            <h2 className="d text-[clamp(2rem,4.4vw,5rem)]">Agents</h2>
            <ul className="mt-8 flex flex-col gap-2">
              {p.agents.map(({ agent, line }, i) => (
                <li key={agent.id} data-draw className={`relative flex items-center gap-3 overflow-hidden bg-white/[.06] pr-3 md:gap-5 md:pr-5 ${i ? "h-24" : "h-44"}`}>
                  <span className={`relative h-full shrink-0 ${i ? "w-20 md:w-24" : "w-28 md:w-56"}`}>{i ? <Image src={agent.icon} alt="" fill sizes="96px" className="object-cover" /> : <Art src={agent.portrait} alt="" fill sizes="400px" className="origin-top scale-[2.1] object-contain object-top" />}</span>
                  <span className="min-w-0 flex-1"><span className={`d block ${i ? "text-xl md:text-2xl" : "text-2xl md:text-5xl"}`}>{agent.name}</span><span className="text-haze">{line.games} games</span></span>
                  <Cell v={`${winRate(line).toFixed(0)}%`} k="wins" /><Cell v={kd(line).toFixed(2)} k="K/D" /><Cell v={acs(line).toFixed(0)} k="score" hide />
                </li>
              ))}
            </ul>
          </Reveal>
          <div>
            <h2 className="d text-[clamp(2rem,4.4vw,5rem)]">Where shots land</h2>
            <HitMap portrait={VALORANT.agents.find((a) => a.name === "KAY/O")!.portrait} head={p.total.head} body={p.total.body} legs={p.total.legs} />
          </div>
        </div>
      </section>

      <section>
        <h2 className="wrap d pb-8 pt-16 text-[clamp(2rem,4.4vw,5rem)] md:pt-24">Maps</h2>
        <ul className="grid sm:grid-cols-2 lg:flex lg:h-[26.25rem]">
          {p.maps.map(({ map, line }) => (
            <li key={map.id} className="group relative flex h-52 items-end overflow-hidden p-5 transition-[flex-grow] duration-500 lg:h-full lg:flex-1 lg:hover:grow-[1.8]">
              <Art src={map.splash} alt="" fill sizes="(max-width:1023px) 50vw, 33vw" className="object-cover brightness-[.55] transition duration-500 group-hover:brightness-90" />
              <span className="relative [text-shadow:0_2px_14px_rgba(0,0,0,.8)]"><span className="d block text-6xl [font-stretch:88%]">{winRate(line).toFixed(0)}%</span><span className="mt-2 block text-xl font-bold">{map.name}</span><span>{line.wins} of {line.games} won</span></span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-studio">
        <Reveal className="wrap grid gap-10 py-16 md:py-24 grid-cols-1 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="d text-[clamp(2rem,4.4vw,5rem)]">Kills by gun</h2>
          <ul className="flex flex-col gap-4">
            {p.guns.slice(0, 6).map((g) => (
              <li key={g.name} className="grid grid-cols-[6.875rem_1fr_auto] items-center gap-5 md:grid-cols-[11.875rem_1fr_auto]">
                <Image src={g.icon} alt={g.name} width={420} height={128} className="h-12 w-full object-contain object-left brightness-0 invert" />
                <span data-grow className="h-9 bg-ink" style={{ width: `${(g.kills / p.guns[0].kills) * 100}%` }} />
                <span className="d w-14 text-right text-3xl [font-stretch:88%]">{g.kills}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="d text-[clamp(2rem,4.4vw,5rem)]">Match history</h2>
        <ol className="mt-8 flex flex-col gap-1.5">
          {p.matches.slice(0, 12).map((m) => (
            <li key={m.id} className="relative isolate grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-4 overflow-hidden bg-white/[.06] pr-4 md:grid-cols-[4.5rem_190px_120px_1fr_150px_90px] md:gap-x-6 md:pr-6">
              {m.agent && <Image src={m.agent.icon} alt={m.agent.name} width={96} height={96} className={`size-14 md:size-[4.5rem] ${m.won ? "bg-cash" : "bg-white/25"}`} />}
              <span><span className="block text-lg font-bold">{m.map?.name}</span><span className="text-sm text-haze">{new Date(m.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}, {tierName(m.tier)}</span></span>
              <span className={`d text-2xl md:text-3xl ${m.won ? "text-cash" : ""}`}><span className="sr-only">{m.won ? "Won" : "Lost"} </span>{m.ours} : {m.theirs}</span>
              <span aria-hidden className="col-span-3 hidden h-6 gap-[3px] md:col-span-1 md:flex">{m.rounds.map((w, i) => <span key={i} className={`max-w-4 flex-1 ${w ? "bg-cash" : "bg-white/20"}`} />)}</span>
              <span className="hidden text-right md:block"><span className="d text-xl [font-stretch:88%]">{m.line.kills} / {m.line.deaths} / {m.line.assists}</span></span>
              <span className="hidden text-right md:block"><span className="d text-xl [font-stretch:88%]">{adr(m.line).toFixed(0)}</span> <span className="text-sm text-haze">dmg</span></span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-haze">The strip shows every round in order, yellow for won. Numbers are kills, deaths and assists, then damage a round.</p>
      </section>
    </div>
  );
}

function Cell({ v, k, hide = false }: { v: string; k: string; hide?: boolean }) {
  return <span className={`w-14 shrink-0 text-right md:w-24 ${hide ? "hidden md:block" : ""}`}><span className="d block text-2xl [font-stretch:88%] md:text-4xl">{v}</span><span className="text-sm text-haze">{k}</span></span>;
}
