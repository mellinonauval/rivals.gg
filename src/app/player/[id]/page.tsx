"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { getPlayer, type Player } from "@/lib/api/players";
import { StatCard } from "@/components/ui/StatCard";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { PerformanceChart } from "@/components/player/PerformanceChart";
import { ClassUsageChart } from "@/components/player/ClassUsageChart";
import { MatchHistory } from "@/components/player/MatchHistory";

export default function PlayerProfile() {
    const params = useParams();
    const id = params.id as string;

    const [player, setPlayer] = useState<Player | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function loadPlayer() {
            setIsLoading(true);
            const data = await getPlayer(id);
            setPlayer(data);
            setIsLoading(false);
        }
        loadPlayer();
    }, [id]);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-12 h-12 text-neon-yellow animate-spin" />
            </div>
        );
    }

    if (!player) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
                <h1 className="font-orbitron font-bold text-3xl md:text-4xl text-neon-red mb-4">TARGET LOST</h1>
                <p className="font-rajdhani text-white/50 text-lg md:text-xl">Could not retrieve operator data for ID: {id}</p>
            </div>
        );
    }

    const isHighRank = player.rank === "RUBY" || player.rank === "DIAMOND";
    const themeColor = isHighRank ? "red" : "yellow";

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            {/* Player Header Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative w-full h-36 sm:h-48 md:h-64 mb-14 sm:mb-16 md:mb-20"
            >
                <GlowingBorder color={themeColor} angles="all" className="w-full h-full">
                    {/* Background */}
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute inset-0 bg-deep-black/60 mix-blend-multiply z-10" />
                        <div className={`absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${themeColor === 'red' ? 'from-neon-red via-deep-black to-deep-black' : 'from-neon-yellow via-deep-black to-deep-black'} z-0`} />
                        <div className="w-full h-full bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[length:20px_20px]" />
                    </div>

                    <div className="relative z-20 h-full flex items-end p-4 md:p-10">
                        {/* Avatar */}
                        <div className="absolute -bottom-8 sm:-bottom-10 md:-bottom-12 left-4 md:left-10 w-16 h-16 sm:w-20 sm:h-20 md:w-32 md:h-32 bg-deep-panel border-2 border-white/20 clip-angled-tl flex items-center justify-center shadow-2xl shrink-0">
                            <span className="font-orbitron text-2xl md:text-3xl text-white/20 font-bold">{player.name.charAt(0)}</span>
                        </div>

                        <div className="ml-20 sm:ml-24 md:ml-40 flex flex-col sm:flex-row sm:items-end justify-between w-full gap-2">
                            <div>
                                <h1 className="font-orbitron font-black text-xl sm:text-3xl md:text-5xl tracking-wider text-white mb-1 md:mb-2">
                                    {player.name}
                                </h1>
                                <div className="flex gap-2 items-center flex-wrap">
                                    <span className={`px-2 py-0.5 font-rajdhani text-xs font-bold uppercase tracking-widest clip-angled-br ${themeColor === 'red' ? 'bg-neon-red text-black' : 'bg-neon-yellow text-black'}`}>
                                        {player.rank}
                                    </span>
                                    <span className="text-white/50 font-rajdhani uppercase tracking-widest text-xs border border-white/20 px-2 py-0.5">
                                        {player.region}
                                    </span>
                                </div>
                            </div>

                            <div className="hidden sm:flex items-center gap-2 text-white/50 font-rajdhani uppercase text-xs tracking-widest">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-glow" />
                                <span>Status: Active</span>
                            </div>
                        </div>
                    </div>
                </GlowingBorder>
            </motion.div>

            {/* Core Stats Grid */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12"
            >
                <StatCard label="K/D Ratio" value={player.stats.kd} color={themeColor} />
                <StatCard label="Win Rate" value={player.stats.winRate} suffix="%" color={themeColor} />
                <StatCard label="Matches" value={player.stats.matches} color={themeColor} />
                <StatCard label="Avg Damage" value={player.stats.damagePerMatch} color={themeColor} />
            </motion.div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                <div className="lg:col-span-2 flex flex-col gap-6 md:gap-8">
                    {/* Performance Chart */}
                    <GlowingBorder color="yellow" angles="tl-br" className="w-full h-64 sm:h-80 md:h-96">
                        <div className="p-4 md:p-6 h-full flex flex-col">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-3 md:mb-4">Performance Trend</h3>
                            <div className="flex-1">
                                <PerformanceChart color={themeColor} />
                            </div>
                        </div>
                    </GlowingBorder>

                    {/* Match History */}
                    <GlowingBorder color="yellow" angles="none" className="w-full">
                        <div className="p-4 md:p-6">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-3 md:mb-4">Combat History</h3>
                            <MatchHistory />
                        </div>
                    </GlowingBorder>
                </div>

                <div className="flex flex-col gap-6 md:gap-8">
                    {/* Class Usage */}
                    <GlowingBorder color="yellow" angles="tl-br" className="w-full h-64 sm:h-72 md:h-80">
                        <div className="p-4 md:p-6 h-full flex flex-col">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-3 md:mb-4">Class Distribution</h3>
                            <div className="flex-1">
                                <ClassUsageChart />
                            </div>
                        </div>
                    </GlowingBorder>
                </div>
            </div>
        </div>
    );
}
