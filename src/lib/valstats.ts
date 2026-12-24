import { VALORANT, uuidOf, type Agent, type ValMap } from "./valorant";

/** The parts of Riot's VAL-MATCH-V1 MatchDto that the profile needs, same names and shape. */
export interface RiotMatch {
  matchInfo: { matchId: string; mapId: string; gameStartMillis: number; queueId: string };
  players: { puuid: string; gameName: string; tagLine: string; teamId: string; characterId: string; competitiveTier: number; stats: { score: number; roundsPlayed: number; kills: number; deaths: number; assists: number } }[];
  teams: { teamId: string; won: boolean; roundsPlayed: number; roundsWon: number }[];
  roundResults: {
    roundNum: number; winningTeam: string;
    playerStats: { puuid: string; kills: { killer: string; finishingDamage: { damageItem: string } }[]; damage: { damage: number; headshots: number; bodyshots: number; legshots: number }[] }[];
  }[];
}

export interface Line { games: number; wins: number; kills: number; deaths: number; assists: number; score: number; rounds: number; damage: number; head: number; body: number; legs: number }
const blank = (): Line => ({ games: 0, wins: 0, kills: 0, deaths: 0, assists: 0, score: 0, rounds: 0, damage: 0, head: 0, body: 0, legs: 0 });

export const acs = (l: Line) => (l.rounds ? l.score / l.rounds : 0);
export const adr = (l: Line) => (l.rounds ? l.damage / l.rounds : 0);
export const kd = (l: Line) => l.kills / Math.max(1, l.deaths);
export const winRate = (l: Line) => (l.games ? (l.wins / l.games) * 100 : 0);
export const hsRate = (l: Line) => { const t = l.head + l.body + l.legs; return t ? (l.head / t) * 100 : 0; };

export interface Played { id: string; at: number; map?: ValMap; agent?: Agent; tier: number; won: boolean; ours: number; theirs: number; line: Line; rounds: boolean[] }
export interface Profile { total: Line; tier: number; agents: { agent: Agent; line: Line }[]; maps: { map: ValMap; line: Line }[]; guns: { name: string; icon: string; kills: number }[]; matches: Played[] }

const agentBy = new Map(VALORANT.agents.map((a) => [uuidOf(a.portrait), a]));
const mapBy = new Map(VALORANT.maps.map((m) => [m.path, m]));
const gunBy = new Map(VALORANT.weapons.map((w) => [uuidOf(w.icon), w]));

function add(into: Line, l: Line) { (Object.keys(into) as (keyof Line)[]).forEach((k) => { into[k] += l[k]; }); }

/** Turns raw matches into a profile. Works on Riot's data as is. */
export function buildProfile(puuid: string, matches: RiotMatch[]): Profile {
  const total = blank();
  const agents = new Map<string, { agent: Agent; line: Line }>(), maps = new Map<string, { map: ValMap; line: Line }>(), guns = new Map<string, number>();
  const played: Played[] = [];

  for (const m of [...matches].sort((a, b) => b.matchInfo.gameStartMillis - a.matchInfo.gameStartMillis)) {
    const me = m.players.find((p) => p.puuid === puuid);
    const team = me && m.teams.find((t) => t.teamId === me.teamId);
    if (!me || !team) continue;
    const other = m.teams.find((t) => t.teamId !== me.teamId);
    const line = blank();
    Object.assign(line, { games: 1, wins: team.won ? 1 : 0, kills: me.stats.kills, deaths: me.stats.deaths, assists: me.stats.assists, score: me.stats.score, rounds: me.stats.roundsPlayed });
    for (const r of m.roundResults) {
      const mine = r.playerStats.find((p) => p.puuid === puuid);
      if (!mine) continue;
      for (const d of mine.damage) { line.damage += d.damage; line.head += d.headshots; line.body += d.bodyshots; line.legs += d.legshots; }
      for (const k of mine.kills) { const g = k.finishingDamage.damageItem.toLowerCase(); if (gunBy.has(g)) guns.set(g, (guns.get(g) ?? 0) + 1); }
    }
    add(total, line);
    const agent = agentBy.get(me.characterId.toLowerCase()), map = mapBy.get(m.matchInfo.mapId);
    if (agent) { const e = agents.get(agent.id) ?? { agent, line: blank() }; add(e.line, line); agents.set(agent.id, e); }
    if (map) { const e = maps.get(map.id) ?? { map, line: blank() }; add(e.line, line); maps.set(map.id, e); }
    played.push({ id: m.matchInfo.matchId, at: m.matchInfo.gameStartMillis, map, agent, tier: me.competitiveTier, won: team.won, ours: team.roundsWon, theirs: other?.roundsWon ?? 0, line, rounds: m.roundResults.map((r) => r.winningTeam === me.teamId) });
  }
  const byGames = (a: { line: Line }, b: { line: Line }) => b.line.games - a.line.games || acs(b.line) - acs(a.line);
  return {
    total, tier: played.find((p) => p.tier > 0)?.tier ?? 0,
    agents: Array.from(agents.values()).sort(byGames), maps: Array.from(maps.values()).sort(byGames),
    guns: Array.from(guns, ([id, kills]) => ({ name: gunBy.get(id)!.name, icon: gunBy.get(id)!.icon, kills })).sort((a, b) => b.kills - a.kills),
    matches: played,
  };
}

const TIERS = ["Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ascendant", "Immortal"];
export const tierName = (t: number) => (t < 3 ? "Unranked" : t >= 27 ? "Radiant" : `${TIERS[Math.floor((t - 3) / 3)]} ${((t - 3) % 3) + 1}`);
export const tierIcon = (t: number) => `https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/${t < 3 ? 0 : t}/largeicon.png`;
export const valPlayerHref = (name: string, tag: string) => `/valorant/player/${encodeURIComponent(`${name}#${tag}`)}`;
