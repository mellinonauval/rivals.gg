/**
 * THE FINALS leaderboards, from the community API at api.the-finals-leaderboard.com.
 * It publishes the top 10,000 of every season. It does not publish K/D, matches or class data.
 */
const BASE = process.env.FINALS_API_URL ?? "https://api.the-finals-leaderboard.com/v1/leaderboard";

/** Bump this when a new season starts. */
export const CURRENT_SEASON = 12;
export const SEASONS = Array.from({ length: CURRENT_SEASON }, (_, i) => CURRENT_SEASON - i);
export const RUBY_SPOTS = 500;
/** Ruby was introduced in Season 3. */
export const hasRuby = (season: number) => season >= 3;

export interface Entry {
  rank: number;
  /** Places gained (positive) or lost (negative) in the last 24 hours. */
  change?: number;
  name: string;
  steamName?: string;
  psnName?: string;
  xboxName?: string;
  clubTag?: string;
  league?: string;
  rankScore?: number;
  /** Season 1 ranked by fame instead of rank score. */
  fame?: number;
}
export interface Board { count: number; data: Entry[] }

interface Query { limit?: number; offset?: number; name?: string }

const HOUR = 3600;

/** Returns null when the API can't be reached, so pages can say so instead of crashing. */
export async function getBoard(season: number, query: Query = {}): Promise<Board | null> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined) qs.set(k, String(v));
  try {
    const res = await fetch(`${BASE}/s${season}/crossplay?${qs}`, {
      next: { revalidate: season === CURRENT_SEASON ? 600 : 24 * HOUR },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return { count: json.count ?? json.data.length, data: json.data };
  } catch {
    return null;
  }
}

export interface SearchHit extends Entry { season: number }

/** Current season first, then the two before it, so lapsed players can still be found. */
export async function searchPlayers(q: string): Promise<SearchHit[] | null> {
  let reached = false;
  for (const season of SEASONS.slice(0, 3)) {
    const board = await getBoard(season, { name: q, limit: 7 });
    if (!board) continue;
    reached = true;
    if (board.data.length) return board.data.map((e) => ({ ...e, season }));
  }
  return reached ? [] : null;
}

export interface CareerSeason { season: number; entry: Entry | null }

const same = (a?: string, b?: string) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

/**
 * One contestant across every season. Embark names change, so seasons where the name isn't
 * found are matched again on PSN or Xbox name. Steam names aren't unique, so they aren't used.
 */
export async function getCareer(name: string): Promise<CareerSeason[] | null> {
  const seasons = [...SEASONS].reverse();
  const boards = await Promise.all(seasons.map((s) => getBoard(s, { name })));
  if (boards.every((b) => b === null)) return null;

  const career: CareerSeason[] = seasons.map((season, i) => ({
    season,
    entry: boards[i]?.data.find((e) => same(e.name, name)) ?? null,
  }));
  const latest = [...career].reverse().find((c) => c.entry)?.entry;
  if (!latest) return [];

  const { psnName, xboxName } = latest;
  if (psnName || xboxName) {
    await Promise.all(
      career.filter((c) => !c.entry).map(async (c) => {
        for (const id of [psnName, xboxName]) {
          if (!id || c.entry) continue;
          const board = await getBoard(c.season, { name: id });
          c.entry = board?.data.find((e) => same(e.psnName, psnName) || same(e.xboxName, xboxName)) ?? null;
        }
      }),
    );
  }
  return career;
}

export const splitName = (full: string) => {
  const i = full.lastIndexOf("#");
  return i > 0 ? { name: full.slice(0, i), tag: full.slice(i) } : { name: full, tag: "" };
};
export const playerHref = (full: string) => `/the-finals/player/${encodeURIComponent(full)}`;
/** Next hands image routes a name that is encoded twice, pages one that is encoded once. */
export const decodeName = (id: string) => {
  const once = decodeURIComponent(id);
  return once.includes("%23") ? decodeURIComponent(once) : once;
};
export const num = (n: number) => n.toLocaleString("en-US");
export const scoreOf = (e: Entry) => e.rankScore ?? e.fame;
