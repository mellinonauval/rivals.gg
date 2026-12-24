import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MetaTitle } from "@/components/valorant/MetaTitle";
import { REGIONS, getRiotBoard, riotEnabled, type Region } from "@/lib/riot";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "VALORANT leaderboard" };
const PER_PAGE = 50;

export default async function Leaderboard({ searchParams }: { searchParams: { region?: string; page?: string } }) {
  if (!riotEnabled()) notFound();
  const region = (searchParams.region && searchParams.region in REGIONS ? searchParams.region : "ap") as Region;
  const page = Math.max(1, Math.floor(Number(searchParams.page)) || 1);
  const board = await getRiotBoard(region, (page - 1) * PER_PAGE, PER_PAGE);
  const pages = Math.ceil((board?.total ?? 0) / PER_PAGE);
  const href = (r: string, p = 1) => `/valorant/leaderboards?region=${r}${p > 1 ? `&page=${p}` : ""}`;

  return (
    <div className="on-paper">
      <MetaTitle title="Leaderboard">{board ? `${REGIONS[region]}, ${board.act.toLowerCase()}.` : REGIONS[region]}</MetaTitle>
      <nav aria-label="Region" className="sticky top-16 z-20 bg-ink text-white">
        <div className="wrap flex overflow-x-auto">
          {Object.entries(REGIONS).map(([r, name]) => (
            <Link key={r} href={href(r)} aria-current={r === region ? "page" : undefined} className={cn("shrink-0 px-5 py-4 font-semibold", r === region ? "bg-paper text-ink" : "hover:bg-ink-soft")}>{name}</Link>
          ))}
        </div>
      </nav>
      <div className="wrap pb-24 pt-6">
        {!board ? (
          <div className="py-16"><h2 className="h2">Riot’s leaderboard isn’t responding</h2><p className="mt-4 text-mute">Reload the page in a minute.</p></div>
        ) : (
          <>
            <table className="w-full table-fixed text-left">
              <thead className="text-sm text-mute"><tr className="border-b-2 border-ink"><th className="w-20 py-3 font-medium md:w-28">Rank</th><th className="py-3 font-medium">Player</th><th className="w-20 py-3 text-right font-medium md:w-32">Wins</th><th className="w-24 py-3 text-right font-medium md:w-36">Rating</th></tr></thead>
              <tbody>
                {board.players.map((p) => (
                  <tr key={p.leaderboardRank} className="border-b border-paper-dim">
                    <td className="d py-3.5 text-xl md:text-2xl">{p.leaderboardRank.toLocaleString("en-US")}</td>
                    <td className="truncate py-3.5 pr-3 text-lg font-bold md:text-xl">{p.gameName ? <>{p.gameName}<span className="ml-1 text-sm font-medium text-mute">#{p.tagLine}</span></> : <span className="font-medium text-mute">Hidden player</span>}</td>
                    <td className="py-3.5 text-right">{p.numberOfWins}</td>
                    <td className="d py-3.5 text-right text-lg md:text-2xl">{p.rankedRating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <nav aria-label="Pages" className="mt-10 flex items-center justify-between">
              {page > 1 ? <Link href={href(region, page - 1)} className="bg-ink px-6 py-3 font-semibold text-white hover:bg-studio">Previous {PER_PAGE}</Link> : <span />}
              <span className="text-mute">Page {page} of {pages}</span>
              {page < pages ? <Link href={href(region, page + 1)} className="bg-ink px-6 py-3 font-semibold text-white hover:bg-studio">Next {PER_PAGE}</Link> : <span />}
            </nav>
          </>
        )}
      </div>
    </div>
  );
}
