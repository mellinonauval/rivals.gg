import "server-only";

/**
 * Official VALORANT leaderboards. Riot only issues production keys for VALORANT, so everything
 * here stays off (no nav link, page returns 404) until RIOT_API_KEY is set.
 */
export const riotEnabled = () => !!process.env.RIOT_API_KEY;

export const REGIONS = { ap: "Asia Pacific", eu: "Europe", na: "North America", kr: "Korea", br: "Brazil", latam: "Latin America" } as const;
export type Region = keyof typeof REGIONS;

async function riot<T>(region: Region, path: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(`https://${region}.api.riotgames.com${path}`, {
      headers: { "X-Riot-Token": process.env.RIOT_API_KEY! },
      next: { revalidate }, signal: AbortSignal.timeout(9000),
    });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

export interface RiotPlayer { leaderboardRank: number; rankedRating: number; numberOfWins: number; gameName?: string; tagLine?: string }

export async function getRiotBoard(region: Region, start: number, size: number) {
  const content = await riot<{ acts: { id: string; name: string; type: string; isActive: boolean }[] }>(region, "/val/content/v1/contents?locale=en-US", 21600);
  const act = content?.acts.find((a) => a.isActive && a.type === "act");
  if (!act) return null;
  const board = await riot<{ players: RiotPlayer[]; totalPlayers: number }>(region, `/val/ranked/v1/leaderboards/by-act/${act.id}?size=${size}&startIndex=${start}`, 600);
  return board && { act: act.name, players: board.players, total: board.totalPlayers };
}
