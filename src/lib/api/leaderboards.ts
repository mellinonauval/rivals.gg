import { type Player } from "./players";

export async function getLeaderboards(): Promise<Player[]> {
    await new Promise(resolve => setTimeout(resolve, 300));

    // Generate 20 mock players for leaderboard
    return Array.from({ length: 20 }).map((_, i) => ({
        id: `l_${i}`,
        name: `ProPlayer_${i + 1}`,
        rank: i < 3 ? "RUBY" : "DIAMOND",
        region: i % 3 === 0 ? "EU" : "NA",
        avatarUrl: `/avatars/avatar-${(i % 5) + 1}.png`,
        stats: {
            kd: +(3.5 - (i * 0.05)).toFixed(2),
            winRate: +(70 - (i * 0.5)).toFixed(1),
            matches: 1000 + (Math.random() * 500) | 0,
            damagePerMatch: 12000 - (i * 100),
        }
    }));
}
