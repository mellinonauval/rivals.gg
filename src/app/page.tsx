import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Clash } from "@/components/hub/Clash";
import { HubSearch } from "@/components/hub/HubSearch";
import { KineticText } from "@/components/motion/KineticText";
import { Reveal } from "@/components/motion/Reveal";
import { CURRENT_SEASON, getBoard, num, playerHref, scoreOf, splitName } from "@/lib/finals";
import { GAMES } from "@/lib/games";
import { VALORANT } from "@/lib/valdata";
import { shotsToKill, timeToKill } from "@/lib/valorant";

export const revalidate = 600;
export const metadata: Metadata = { title: { absolute: "rivals.gg: know your rivals" }, description: "Live ranks for THE FINALS. Agents, weapon damage and map callouts for VALORANT." };

const METRES = 15, HP = 150;

export default async function Front() {
  const top = (await getBoard(CURRENT_SEASON, { limit: 8 }))?.data ?? [];
  const agents = ["jett", "reyna", "omen", "raze", "viper", "phoenix"].map((id) => VALORANT.agents.find((a) => a.id === id)!).filter(Boolean);
  const guns = VALORANT.weapons.filter((g) => g.category === "Rifle" || g.category === "SMG" || g.category === "Heavy")
    .map((g) => ({ g, t: timeToKill(g, METRES, "body", HP), shots: shotsToKill(g, METRES, "body", HP) }))
    .sort((a, b) => a.t - b.t || a.g.cost - b.g.cost).slice(0, 5);

  return (
    <>
      <Clash agents={agents} live={top.map((e) => ({ rank: e.rank, name: splitName(e.name).name, score: num(scoreOf(e) ?? 0) }))} />
      <div className="relative z-10 bg-ink text-white">
        <div className="wrap grid items-center gap-x-14 gap-y-5 py-7 lg:h-[9.25rem] lg:py-0 lg:grid-cols-[auto_minmax(0,1fr)]">
          <h1 className="d whitespace-nowrap text-[clamp(1.9rem,3.6vw,4rem)]">Know your rivals</h1>
          <HubSearch />
        </div>
      </div>

      <div className="grid text-white lg:grid-cols-2">
        <Reveal className="led bg-studio">
          <section className="bleed-l flex h-full flex-col px-4 py-16 md:px-10 md:py-24">
            <KineticText as="h2" rest={100} className="d text-[clamp(2rem,4vw,4.6rem)]">Leading THE FINALS</KineticText>
            <p className="mt-3 text-lg">{top.length ? `Season ${CURRENT_SEASON}, refreshed every ten minutes.` : "The leaderboard isn’t responding. Reload in a minute."}</p>
            <ol className="mt-10">
              {top.slice(0, 5).map((e, i) => (
                <li key={e.name}>
                  <Link href={playerHref(e.name)} className="flex items-baseline gap-4 border-t-2 border-white/25 py-3 hover:bg-ink hover:px-4 md:gap-6">
                    <span className="d w-8 text-2xl text-cash">{e.rank}</span>
                    <span className="d min-w-0 flex-1 truncate py-1" style={{ fontSize: `clamp(1.4rem, ${3.1 - i * 0.28}vw, ${3.6 - i * 0.3}rem)`, fontStretch: `${125 - i * 12}%` }}>{splitName(e.name).name}</span>
                    <span className="d text-xl [font-stretch:88%] md:text-3xl">{num(scoreOf(e) ?? 0)}</span>
                  </Link>
                </li>
              ))}
            </ol>
            <GameLinks id="the-finals" />
          </section>
        </Reveal>
        <Reveal className="bg-[#120E22]">
          <section className="bleed-r flex h-full flex-col px-4 py-16 md:px-10 md:py-24">
            <KineticText as="h2" rest={100} className="d text-[clamp(2rem,4vw,4.6rem)]">Quickest in VALORANT</KineticText>
            <p className="mt-3 text-lg text-haze">Automatic guns at {METRES} metres, body shots, heavy armour. Patch {VALORANT.patch}.</p>
            <ol className="mt-10">
              {guns.map(({ g, t, shots }, i) => (
                <li key={g.id}>
                  <Link href="/valorant/weapons" className="group grid grid-cols-[2rem_1fr_auto] items-center gap-4 border-t-2 border-white/15 py-3 hover:bg-cash hover:px-4 hover:text-ink md:grid-cols-[2rem_minmax(0,1fr)_110px_auto] xl:grid-cols-[2rem_minmax(0,1fr)_150px_auto] md:gap-6">
                    <span className="d text-2xl text-cash group-hover:text-ink">{i + 1}</span>
                    <span><span className="d block text-2xl md:text-4xl">{g.name}</span><span className="text-haze group-hover:text-ink">{shots} shots</span></span>
                    <Image src={g.icon} alt="" width={420} height={128} className="hidden h-12 w-full object-contain brightness-0 invert group-hover:invert-0 md:block" />
                    <span className="d text-xl [font-stretch:88%] md:text-3xl">{t.toFixed(2)} s</span>
                  </Link>
                </li>
              ))}
            </ol>
            <GameLinks id="valorant" />
          </section>
        </Reveal>
      </div>
    </>
  );
}

function GameLinks({ id }: { id: string }) {
  const game = GAMES.find((g) => g.id === id)!;
  return (
    <nav aria-label={game.name} className="mt-auto flex flex-wrap gap-1.5 pt-12">
      {game.nav.map((l) => (
        <Link key={l.href} href={l.href} className="d -skew-x-[10deg] bg-white px-5 py-3.5 text-lg text-ink hover:bg-cash md:px-7 md:text-2xl"><span className="inline-block skew-x-[10deg]">{l.name}</span></Link>
      ))}
    </nav>
  );
}
