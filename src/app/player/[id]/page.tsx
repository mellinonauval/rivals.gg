import type { Metadata } from "next";
import Link from "next/link";
import { CareerChart } from "@/components/player/CareerChart";
import { Search } from "@/components/site/Search";
import { Unavailable } from "@/components/site/Unavailable";
import { CURRENT_SEASON, decodeName, getBoard, getCareer, num, playerHref, scoreOf, splitName } from "@/lib/finals";

export const revalidate = 600;

interface Props { params: { id: string } }

export function generateMetadata({ params }: Props): Metadata {
  const { name } = splitName(decodeName(params.id));
  return { title: name, description: `${name}'s rank in every season of THE FINALS.` };
}

export default async function Player({ params }: Props) {
  const full = decodeName(params.id);
  const career = await getCareer(full);
  if (!career) return <Unavailable />;

  const played = career.filter((c) => c.entry);
  if (!played.length) {
    return (
      <div className="on-paper wrap py-24">
        <h1 className="h2">No ranks found for {full}</h1>
        <p className="mb-8 mt-4 max-w-[52ch] text-lg text-mute">Only the top 10,000 of each season is published. If they changed their name, search for the new one.</p>
        <div className="max-w-xl border-2 border-ink"><Search /></div>
      </div>
    );
  }

  const latest = played[played.length - 1];
  const e = latest.entry!;
  const active = latest.season === CURRENT_SEASON;
  const { name, tag } = splitName(e.name);
  const best = played.reduce((a, b) => (b.entry!.rank < a.entry!.rank ? b : a));
  const ruby = played.filter((c) => c.entry!.league === "Ruby").length;
  const around = active ? await getBoard(CURRENT_SEASON, { offset: Math.max(0, e.rank - 4), limit: 7 }) : null;
  const change = e.change ?? 0;

  return (
    <>
      <div className="overflow-hidden bg-studio text-white">
        <div className="wrap pb-12 pt-12 md:pb-16 md:pt-20">
          <p className="text-lg">
            {e.clubTag && <span className="mr-3 bg-ink px-2 py-0.5 font-semibold">{e.clubTag}</span>}
            {e.league}{active ? "" : `, last ranked in Season ${latest.season}`}
          </p>
          <h1 className="d mt-4 whitespace-nowrap [font-stretch:125%]"
            style={{ fontSize: `min(11rem, ${(88 / (Math.max(name.length, 4) * 0.92)).toFixed(2)}vw)` }}>
            {name}<span className="sr-only">{tag}</span>
          </h1>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 md:mt-14 md:flex md:gap-16">
            <Fact label={active ? "Rank now" : `Rank in Season ${latest.season}`} value={num(e.rank)}
              note={active ? (change === 0 ? "No change since yesterday" : `${change > 0 ? "Up" : "Down"} ${num(Math.abs(change))} since yesterday`) : undefined} />
            {scoreOf(e) !== undefined && <Fact label={latest.season === 1 ? "Fame" : "Rank score"} value={num(scoreOf(e)!)} />}
            <Fact label="Best finish" value={num(best.entry!.rank)} note={`Season ${best.season}`} />
            <Fact label="Seasons in Ruby" value={String(ruby)} note={`Ranked in ${played.length} of ${career.length}`} />
          </dl>
        </div>
      </div>

      <section className="bg-ink py-16 text-white md:py-24">
        <div className="wrap">
          <h2 className="h2">Rank, season by season</h2>
          <CareerChart career={career} />
        </div>
      </section>

      <div className="on-paper wrap grid gap-16 py-16 md:py-24 lg:grid-cols-2 lg:gap-24">
        {around && around.data.length > 1 && (
          <section>
            <h2 className="h2">Who’s close</h2>
            <ol className="mt-8 border-t-2 border-ink">
              {around.data.map((o) => {
                const me = o.name === e.name;
                const gap = (o.rankScore ?? 0) - (e.rankScore ?? 0);
                return (
                  <li key={o.name} className="border-b border-paper-dim">
                    <Link href={playerHref(o.name)} aria-current={me ? "true" : undefined} className={`flex items-baseline gap-4 px-2 py-3 ${me ? "bg-ink text-white" : "hover:bg-cash"}`}>
                      <span className="d w-16 text-xl [font-stretch:70%]">{num(o.rank)}</span>
                      <span className="min-w-0 flex-1 truncate text-lg font-semibold">{splitName(o.name).name}</span>
                      <span>{me ? num(e.rankScore ?? 0) : gap === 0 ? "level" : `${num(Math.abs(gap))} ${gap > 0 ? "ahead" : "behind"}`}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
        <section>
          <h2 className="h2">Record</h2>
          <table className="mt-8 w-full table-fixed border-t-2 border-ink text-left">
            <thead className="sr-only"><tr><th className="w-12">Season</th><th>Name used</th><th className="w-28">League</th><th className="w-20">Rank</th></tr></thead>
            <tbody>
              {[...played].reverse().map(({ season, entry }) => (
                <tr key={season} className="border-b border-paper-dim">
                  <td className="w-12 py-3 text-mute">S{season}</td>
                  <td className="truncate py-3 pr-3 font-semibold">{splitName(entry!.name).name}</td>
                  <td className="w-28 whitespace-nowrap py-3">{entry!.league}</td>
                  <td className="d w-20 py-3 text-right text-xl [font-stretch:80%]">{num(entry!.rank)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-mute">Older names are matched by PSN or Xbox account. K/D and match history aren’t published for THE FINALS.</p>
        </section>
      </div>
    </>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col">
      <dt>{label}</dt>
      <dd className="d mt-1 text-4xl [font-stretch:80%] md:text-6xl">{value}</dd>
      {note && <dd className="mt-2 text-sm">{note}</dd>}
    </div>
  );
}
