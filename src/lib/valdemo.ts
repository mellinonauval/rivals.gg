import { VALORANT } from "./valdata";
import { uuidOf } from "./valorant";
import type { RiotMatch } from "./valstats";

/** An invented player, in Riot's match format, so the profile can be shown before real accounts can link. */
export const DEMO = { name: "Demo", tag: "RVLS", puuid: "demo" };

export function demoMatches(): RiotMatch[] {
  let seed = 20261224;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const between = (a: number, b: number) => a + rnd() * (b - a);
  const weighted = <T,>(list: [T, number][]) => { let r = rnd() * list.reduce((s, x) => s + x[1], 0); for (const [v, w] of list) if ((r -= w) <= 0) return v; return list[0][0]; };
  const agent = (id: string) => uuidOf(VALORANT.agents.find((a) => a.id === id)!.icon);
  const gun = (id: string) => uuidOf(VALORANT.weapons.find((w) => w.id === id)!.icon).toUpperCase();
  const pool = ["ascent", "haven", "lotus", "bind", "split", "sunset", "abyss"].map((id) => VALORANT.maps.find((m) => m.id === id)!);
  const start = Date.parse("2026-12-23T13:00:00Z");

  return Array.from({ length: 24 }, (_, i) => {
    const skill = between(0.72, 1.32), won = rnd() < 0.3 + skill * 0.24;
    const lose = Math.floor(between(4, 12)), total = 13 + lose;
    const order = Array.from({ length: total - 1 }, (_, r) => r < 12 === won).sort(() => rnd() - 0.5).concat(won);
    const who = weighted([["jett", 11], ["raze", 5], ["omen", 4], ["sova", 2]] as [string, number][]);
    let kills = 0, score = 0;
    const roundResults = order.map((ours, roundNum) => {
      const n = weighted([[0, 40 / skill], [1, 34], [2, 17 * skill], [3, 6 * skill], [4, 1.4 * skill]] as [number, number][]);
      kills += n;
      const shots = Math.ceil(n * 3 + between(0, 4)), head = Math.round(shots * between(0.12, 0.42)), legs = Math.round(shots * between(0, 0.14));
      const damage = Math.round(n * 138 + between(0, 70));
      score += damage + n * 72;
      return {
        roundNum, winningTeam: ours ? "Blue" : "Red",
        playerStats: [{
          puuid: DEMO.puuid,
          kills: Array.from({ length: n }, () => ({ killer: DEMO.puuid, finishingDamage: { damageItem: gun(weighted([["vandal", 48], ["phantom", 22], ["operator", 12], ["sheriff", 8], ["spectre", 6], ["ghost", 5]] as [string, number][])) } })),
          damage: [{ damage, headshots: head, bodyshots: Math.max(0, shots - head - legs), legshots: legs }],
        }],
      };
    });
    return {
      matchInfo: { matchId: `demo-${i}`, mapId: pool[Math.floor(rnd() * pool.length)].path, gameStartMillis: start - i * 1000 * 60 * 60 * between(7, 13), queueId: "competitive" },
      players: [{ puuid: DEMO.puuid, gameName: DEMO.name, tagLine: DEMO.tag, teamId: "Blue", characterId: agent(who), competitiveTier: i < 7 ? 21 : i < 16 ? 20 : 19, stats: { score: Math.round(score), roundsPlayed: total, kills, deaths: Math.round(total * between(0.52, 0.8)), assists: Math.round(total * between(0.12, 0.4)) } }],
      teams: [{ teamId: "Blue", won, roundsPlayed: total, roundsWon: won ? 13 : lose }, { teamId: "Red", won: !won, roundsPlayed: total, roundsWon: won ? lose : 13 }],
      roundResults,
    };
  });
}
