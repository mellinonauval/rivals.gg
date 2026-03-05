export interface Player {
    id: string;
    name: string;
    rank: "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | "DIAMOND" | "RUBY";
    region: "NA" | "EU" | "SA" | "ASIA" | "OCE";
    avatarUrl: string;
    stats: {
        kd: number;
        winRate: number;
        matches: number;
        damagePerMatch: number;
    };
}

const MOCK_PLAYERS: Player[] = [
    {
        id: "p1",
        name: "Shroud#1234",
        rank: "DIAMOND",
        region: "NA",
        avatarUrl: "/avatars/avatar-1.png",
        stats: { kd: 3.2, winRate: 68.5, matches: 1540, damagePerMatch: 12500 }
    },
    {
        id: "p2",
        name: "Aceu#999",
        rank: "RUBY",
        region: "NA",
        avatarUrl: "/avatars/avatar-2.png",
        stats: { kd: 4.1, winRate: 72.1, matches: 2100, damagePerMatch: 14200 }
    },
    {
        id: "p3",
        name: "Tenz#8888",
        rank: "DIAMOND",
        region: "NA",
        avatarUrl: "/avatars/avatar-3.png",
        stats: { kd: 3.8, winRate: 65.4, matches: 980, damagePerMatch: 11800 }
    },
    {
        id: "p4",
        name: "Faker#2024",
        rank: "PLATINUM",
        region: "ASIA",
        avatarUrl: "/avatars/avatar-4.png",
        stats: { kd: 2.1, winRate: 58.2, matches: 340, damagePerMatch: 8500 }
    },
];

export async function searchPlayers(query: string): Promise<Player[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (!query) return [];

    return MOCK_PLAYERS.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase())
    );
}

export async function getPlayer(id: string): Promise<Player | null> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return MOCK_PLAYERS.find(p => p.id === id) || null;
}
