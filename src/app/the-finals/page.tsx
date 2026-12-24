import type { Metadata } from "next";
import Link from "next/link";
import { Stage } from "@/components/home/Stage";
import { Banners, type Champion } from "@/components/home/Banners";
import { KineticText } from "@/components/motion/KineticText";
import { Reveal } from "@/components/motion/Reveal";
import { Roll } from "@/components/motion/Roll";
import { Unavailable } from "@/components/site/Unavailable";
import { CURRENT_SEASON, RUBY_SPOTS, SEASONS, getBoard, num, playerHref, splitName, type Entry } from "@/lib/finals";

export const revalidate = 600;
export const metadata: Metadata = { title: "THE FINALS ranks", description: "Look up any ranked contestant in THE FINALS, follow the race for Ruby and see twelve seasons of leaderboards." };

/** Groups first places by person. PSN name links accounts whose Embark name changed. */
function toChampions(rows: { season: number; entry: Entry }[]): Champion[] {
  const key = (e: Entry) => (e.psnName || e.name).toLowerCase();
  const wins = new Map<string, number>();
  rows.forEach((r) => wins.set(key(r.entry), (wins.get(key(r.entry)) ?? 0) + 1));
  return rows.map(({ season, entry }) => ({
    season,
    name: splitName(entry.name).name,
    href: playerHref(entry.name),
    wins: wins.get(key(entry))!,
    reigning: season === CURRENT_SEASON,
  }));
}

export default async function TheFinals() {
  const [board, ...winners] = await Promise.all([
    getBoard(CURRENT_SEASON, { limit: 1000 }),
    ...[...SEASONS].reverse().map(async (season) => ({ season, entry: (await getBoard(season, { limit: 1 }))?.data[0] })),
  ]);
  const players = board?.data ?? [];
  const champions = toChampions(winners.filter((w): w is { season: number; entry: Entry } => !!w.entry));
  const mostWins = Math.max(0, ...champions.map((c) => c.wins));
  const record = mostWins > 1 ? [...champions].reverse().find((c) => c.wins === mostWins) : undefined;

  const line = players.slice(RUBY_SPOTS - 4, RUBY_SPOTS + 4);
  const cutoff = players[RUBY_SPOTS - 1]?.rankScore ?? 0;
  const climbers = [...players].sort((a, b) => (b.change ?? 0) - (a.change ?? 0)).slice(0, 6).filter((e) => (e.change ?? 0) > 0);
  const most = climbers[0]?.change ?? 1;

  return (
    <>
      <Stage top={players.slice(0, 10)} season={CURRENT_SEASON} />
      {!players.length && <Unavailable />}

      {cutoff > 0 && (
        <section className="on-paper bg-paper py-20 md:py-32">
          <div className="wrap grid gap-20 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
            <Reveal>
              <h2 className="d text-[clamp(1.8rem,2.8vw,3.2rem)]">The Ruby line sits at</h2>
              <Roll value={num(cutoff)} className="d mt-2 text-[clamp(4.6rem,13vw,14rem)] text-studio [font-stretch:100%]" />
              <p className="mt-6 max-w-[48ch] text-xl text-mute">Only the top {RUBY_SPOTS} hold Ruby. These eight are fighting over the last places.</p>
              <ol className="mt-10">
                {line.map((e) => {
                  const safe = e.rank <= RUBY_SPOTS;
                  const gap = (e.rankScore ?? 0) - cutoff;
                  return (
                    <li key={e.name} className={e.rank === RUBY_SPOTS ? "relative border-b border-transparent after:absolute after:inset-x-0 after:-bottom-1 after:h-1.5 after:bg-studio" : "border-b border-paper-dim"}>
                      <Link href={playerHref(e.name)} className={`flex items-baseline gap-4 py-3 hover:bg-cash ${safe ? "" : "text-mute hover:text-ink"}`}>
                        <span className="d w-14 text-xl [font-stretch:70%]">{e.rank}</span>
                        <span className="min-w-0 flex-1 truncate text-lg font-semibold">{splitName(e.name).name}</span>
                        <span className="text-sm">{e.rank === RUBY_SPOTS ? "last one in" : safe ? `${num(gap)} clear` : gap === 0 ? "level" : `${num(-gap)} short`}</span>
                        <span className="d w-20 text-right text-xl [font-stretch:80%]">{num(e.rankScore ?? 0)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </Reveal>
            <Reveal className="lg:pt-4">
              <KineticText as="h2" rest={105} className="h2">Up the most since yesterday</KineticText>
              <ol className="mt-10 flex flex-col gap-6">
                {climbers.map((e) => (
                  <li key={e.name}>
                    <Link href={playerHref(e.name)} className="group block">
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="min-w-0 truncate text-lg font-semibold group-hover:underline">{splitName(e.name).name}</span>
                        <span className="shrink-0 text-mute">{num(e.rank + e.change!)} to {num(e.rank)}</span>
                      </span>
                      <span className="mt-1.5 flex items-center gap-3">
                        <span data-grow className="led h-8 bg-studio group-hover:bg-ink" style={{ width: `${Math.max(3, (e.change! / most) * 78)}%` }} />
                        <span className="d text-xl [font-stretch:80%]">{num(e.change!)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-mute">Places gained in 24 hours, among the current top 1,000.</p>
            </Reveal>
          </div>
        </section>
      )}

      {champions.length > 0 && (
        <section className="led bg-studio text-white">
          <div className="wrap pb-12 pt-20 md:pt-28">
            <KineticText as="h2" rest={105} className="d text-[clamp(2.2rem,6vw,6.5rem)]">Every season’s number one</KineticText>
            <p className="mt-4 max-w-[52ch] text-lg">
              {record
                ? `${record.name} has the most, with ${record.wins}. Yellow banners belong to anyone who has done it more than once.`
                : "Whoever finished first gets a banner. The latest season is still being decided."}
            </p>
          </div>
          <Banners champions={champions} />
          <div className="h-20 md:h-28" />
        </section>
      )}
    </>
  );
}
