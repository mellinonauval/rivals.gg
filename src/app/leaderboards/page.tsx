"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, TrendingUp } from "lucide-react";
import { getLeaderboards } from "@/lib/api/leaderboards";
import { type Player } from "@/lib/api/players";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { PlayerCard } from "@/components/ui/PlayerCard";

export default function Leaderboards() {
    const [players, setPlayers] = useState<Player[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const data = await getLeaderboards();
            setPlayers(data);
            setIsLoading(false);
        }
        load();
    }, []);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-12 h-12 text-neon-yellow animate-spin" />
            </div>
        );
    }

    const top3 = players.slice(0, 3);
    const rest = players.slice(3);

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-8 md:mb-12 text-center md:text-left">
                <h1 className="font-orbitron font-black text-2xl sm:text-4xl md:text-6xl uppercase tracking-widest text-white mb-2">
                    Global <span className="text-neon-yellow">Rankings</span>
                </h1>
                <p className="font-rajdhani text-white/50 text-base md:text-xl tracking-wider uppercase">
                    Season 3 • Top Operators Worldwide
                </p>
            </div>

            {/* Top 3 Spotlight */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-10 md:mb-16 items-end">
                {/* #2 */}
                <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="order-2 sm:order-1 sm:h-[90%]">
                    <TopPlayerCard player={top3[1]} rank={2} color="yellow" />
                </motion.div>
                {/* #1 */}
                <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="order-1 sm:order-2 sm:z-10 sm:-translate-y-4">
                    <TopPlayerCard player={top3[0]} rank={1} color="red" />
                </motion.div>
                {/* #3 */}
                <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }} className="order-3 sm:h-[85%]">
                    <TopPlayerCard player={top3[2]} rank={3} color="yellow" />
                </motion.div>
            </div>

            {/* Leaderboard Table */}
            <div className="space-y-3 max-w-5xl mx-auto">
                {/* Desktop Header */}
                <div className="hidden md:flex items-center px-4 py-2 font-rajdhani text-white/50 uppercase tracking-widest text-sm border-b border-white/10">
                    <div className="w-16">Rank</div>
                    <div className="flex-1">Player</div>
                    <div className="w-24 text-right">K/D</div>
                    <div className="w-28 text-right flex items-center justify-end gap-1 text-neon-yellow cursor-pointer">
                        Win Rate <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="w-24 text-right">Matches</div>
                </div>

                {rest.map((p, idx) => (
                    <motion.div
                        key={p.id}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ delay: 0.04 * Math.min(idx, 6) }}
                        className="flex items-center group relative border border-white/5 bg-deep-panel/30 hover:bg-white/5 transition-colors"
                    >
                        {/* Rank */}
                        <div className="w-10 md:w-16 shrink-0 flex justify-center py-2 font-orbitron font-bold text-white/30 text-base md:text-xl">
                            #{idx + 4}
                        </div>

                        {/* Player info */}
                        <div className="flex-1 min-w-0 py-2">
                            <PlayerCard player={p} />
                        </div>

                        {/* Stats (hidden on small mobile) */}
                        <div className="hidden sm:flex items-center gap-2 md:gap-0 pr-4">
                            <div className="w-16 md:w-24 text-right font-orbitron font-bold text-sm text-white/70">{p.stats.kd}</div>
                            <div className="w-20 md:w-28 text-right font-orbitron font-bold text-sm text-neon-yellow">{p.stats.winRate}%</div>
                            <div className="hidden md:block w-24 text-right font-rajdhani text-sm text-white/50">{p.stats.matches.toLocaleString()}</div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

function TopPlayerCard({ player, rank, color }: { player: Player, rank: number, color: "red" | "yellow" }) {
    if (!player) return null;
    return (
        <GlowingBorder color={color} angles="all" className="w-full h-full flex flex-col p-4 md:p-6 items-center text-center relative overflow-hidden">
            {/* Large background rank */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 font-orbitron font-black text-[100px] md:text-[200px] opacity-5 select-none text-white pointer-events-none">
                {rank}
            </div>

            <div className={`w-10 h-10 md:w-12 md:h-12 clip-angled mb-4 md:mb-6 flex items-center justify-center font-orbitron font-black text-xl md:text-2xl ${color === 'red' ? 'bg-neon-red text-black' : 'bg-neon-yellow text-black'}`}>
                #{rank}
            </div>

            <h3 className="font-orbitron font-bold text-lg md:text-2xl tracking-wider mb-1 text-white">{player.name}</h3>
            <span className="font-rajdhani uppercase text-xs md:text-sm tracking-widest text-white/50 mb-4 md:mb-6">{player.rank} • {player.region}</span>

            <div className="w-full grid grid-cols-2 gap-2 mt-auto">
                <div className="bg-black/40 p-2 clip-angled-tl border border-white/5">
                    <span className="block text-[10px] md:text-xs text-white/50 uppercase font-rajdhani">Win Rate</span>
                    <span className={`font-orbitron font-bold text-sm md:text-base ${color === 'red' ? 'text-neon-red' : 'text-neon-yellow'}`}>{player.stats.winRate}%</span>
                </div>
                <div className="bg-black/40 p-2 clip-angled-br border border-white/5">
                    <span className="block text-[10px] md:text-xs text-white/50 uppercase font-rajdhani">K/D</span>
                    <span className={`font-orbitron font-bold text-sm md:text-base ${color === 'red' ? 'text-neon-red' : 'text-neon-yellow'}`}>{player.stats.kd}</span>
                </div>
            </div>
        </GlowingBorder>
    );
}
