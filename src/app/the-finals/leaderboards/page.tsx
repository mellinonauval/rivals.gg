import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { KineticText } from "@/components/motion/KineticText";
import { Podium } from "@/components/site/Podium";
import { Unavailable } from "@/components/site/Unavailable";
import { CURRENT_SEASON, RUBY_SPOTS, SEASONS, getBoard, hasRuby, num, playerHref, scoreOf, splitName } from "@/lib/finals";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The top 10,000 contestants in THE FINALS for every season so far.",
};

const PER_PAGE = 50;

export default async function Leaderboards({ searchParams }: { searchParams: { season?: string; q?: string; page?: string } }) {
  const asked = Number(searchParams.season);
  const season = SEASONS.includes(asked) ? asked : CURRENT_SEASON;
  const q = (searchParams.q ?? "").trim().slice(0, 40);
  const page = Math.max(1, Math.floor(Number(searchParams.page)) || 1);

  const [board, ruby] = await Promise.all([
    getBoard(season, { limit: PER_PAGE, offset: (page - 1) * PER_PAGE, name: q || undefined }),
    hasRuby(season) ? getBoard(season, { limit: 1, offset: RUBY_SPOTS - 1 }) : null,
  ]);
  const rows = board?.data ?? [];
  const pages = Math.max(1, Math.ceil((board?.count ?? 0) / PER_PAGE));
  const cutoff = ruby?.data[0]?.rankScore;
  const live = season === CURRENT_SEASON;
  const scored = rows.some((e) => scoreOf(e) !== undefined);
  const podium = page === 1 && !q;

  const href = (next: { season?: number; page?: number }) => {
    const p = new URLSearchParams();
    const s = next.season ?? season;
    if (s !== CURRENT_SEASON) p.set("season", String(s));
    if (q) p.set("q", q);
    if ((next.page ?? 1) > 1) p.set("page", String(next.page));
    const qs = p.toString();
    return qs ? `/the-finals/leaderboards?${qs}` : "/the-finals/leaderboards";
  };

  const podiumRows = podium ? rows.slice(0, 3) : [];
  const listed = rows.slice(podiumRows.length);

  return (
    <div className="on-paper">
      <div className="led bg-studio text-white">
        <div className="wrap grid grid-cols-1 gap-x-16 gap-y-8 pt-10 md:pt-14 xl:grid-cols-[minmax(22.5rem,1fr)_1.9fr]">
          <div className="flex flex-col justify-between gap-8 pb-10">
            <div>
              <KineticText rest={100} max={130} className="d text-[clamp(2.3rem,4.4vw,5.2rem)]">Leaderboard</KineticText>
              <p className="mt-4 text-xl">
                {live ? `Season ${season}, live.` : `Season ${season}, final standings.`}
                {cutoff ? ` Ruby ${live ? "takes" : "took"} ${num(cutoff)}.` : ""}
              </p>
            </div>
            <form action="/the-finals/leaderboards" className="flex w-full">
              {!live && <input type="hidden" name="season" value={season} />}
              <label htmlFor="q" className="sr-only">Filter by name</label>
              <input id="q" name="q" defaultValue={q} placeholder={`Name in Season ${season}`} className="h-14 min-w-0 flex-1 bg-white px-4 text-ink placeholder:text-mute" />
              <button className="h-14 bg-ink px-6 font-semibold hover:bg-cash hover:text-ink">Filter</button>
            </form>
          </div>
          {podiumRows.length === 3 && (
            <Podium places={podiumRows.map((e) => ({
              rank: e.rank, name: splitName(e.name).name, href: playerHref(e.name), club: e.clubTag,
              score: scoreOf(e) === undefined ? undefined : num(scoreOf(e)!),
            }))} key={season} />
          )}
        </div>
      </div>

      <nav aria-label="Season" className="sticky top-16 z-20 bg-ink text-white">
        <div className="wrap flex items-stretch overflow-x-auto">
          <span className="flex shrink-0 items-center pr-5 font-semibold">Season</span>
          {SEASONS.map((s) => (
            <Link key={s} href={href({ season: s })} aria-label={`Season ${s}`} aria-current={s === season ? "page" : undefined}
              className={cn("d min-w-14 shrink-0 px-3 py-4 text-center text-xl md:flex-1", s === season ? "bg-paper text-ink" : "hover:bg-ink-soft")}>{s}</Link>
          ))}
        </div>
      </nav>

      {!board ? <Unavailable /> : (
        <div className="wrap pb-24 pt-6">
          {!rows.length ? (
            <div className="py-16">
              <h2 className="h2">No match for “{q}”</h2>
              <p className="mt-4 text-mute">They may have missed the top 10,000 in Season {season}. <Link href={`/the-finals/leaderboards${live ? "" : `?season=${season}`}`} className="link text-ink">Clear the filter</Link> or pick another season.</p>
            </div>
          ) : (
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">Season {season} ranked leaderboard, page {page} of {pages}</caption>
              <thead className="text-sm text-mute">
                <tr className="border-b-2 border-ink">
                  <th className="w-16 py-3 font-medium md:w-24">Rank</th>
                  <th className="py-3 font-medium">Player</th>
                  <th className="hidden w-[16%] py-3 font-medium md:table-cell">Club</th>
                  <th className="hidden w-36 py-3 font-medium sm:table-cell md:w-[16%]">League</th>
                  {live && <th className="w-16 py-3 text-right font-medium md:w-[12%]"><abbr title="Places gained or lost in 24 hours" className="no-underline">24h</abbr></th>}
                  {scored && <th className="w-[5.25rem] py-3 text-right font-medium md:w-[14%]">{season === 1 ? "Fame" : "Score"}</th>}
                </tr>
              </thead>
              <tbody>
                {listed.map((e) => {
                  const { name, tag } = splitName(e.name);
                  const change = e.change ?? 0;
                  return (
                    <tr key={e.rank + e.name} className={cn("relative border-b border-paper-dim hover:bg-cash", !q && hasRuby(season) && e.rank === RUBY_SPOTS && "border-b-[5px] border-studio")}>
                      <td className={"d py-3.5 text-xl [font-stretch:85%] md:text-2xl"}>{num(e.rank)}</td>
                      <td className="py-3 pr-3">
                        <Link href={playerHref(e.name)} className="block truncate after:absolute after:inset-0">
                          <span className="text-lg font-bold md:text-xl">{name}</span>
                          <span className="ml-1 hidden text-sm text-mute md:inline">{tag}</span>
                        </Link>
                      </td>
                      <td className="hidden truncate py-3 md:table-cell">{e.clubTag}</td>
                      <td className="hidden py-3 sm:table-cell">{e.league}</td>
                      {live && (
                        <td className="py-3 text-right">
                          {change === 0 ? <span className="text-mute">same</span> : (
                            <span className={change > 0 ? "font-semibold" : "text-mute"}>
                              <span aria-hidden>{change > 0 ? "▲" : "▼"} </span><span className="sr-only">{change > 0 ? "up" : "down"} </span>{num(Math.abs(change))}
                            </span>
                          )}
                        </td>
                      )}
                      {scored && <td className="d py-3 text-right text-lg [font-stretch:85%] md:text-2xl">{num(scoreOf(e) ?? 0)}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {pages > 1 && rows.length > 0 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-between gap-4">
              {page > 1 ? <Link href={href({ page: page - 1 })} className="bg-ink px-6 py-3 font-semibold text-white hover:bg-studio">Previous {PER_PAGE}</Link> : <span />}
              <span className="text-center text-mute">Page {page} of {pages}</span>
              {page < pages ? <Link href={href({ page: page + 1 })} className="bg-ink px-6 py-3 font-semibold text-white hover:bg-studio">Next {PER_PAGE}</Link> : <span />}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
