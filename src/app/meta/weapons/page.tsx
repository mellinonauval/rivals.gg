"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { MetaInsightsPanel } from "@/components/meta/MetaInsightsPanel";
import { Crosshair, TrendingUp, TrendingDown, X, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";

interface Weapon {
    id: string; name: string; class: "LIGHT" | "MEDIUM" | "HEAVY" | "ALL"; type: string;
    pickRate: number; avgDmg: number; tier: "S" | "A" | "B" | "C"; killRate: number;
    accuracy: number; trend: "up" | "down" | "flat"; winRate: number;
    bestPairing: string; avgKills: number;
    damageFalloff: { dist: string; dmg: number }[];
    usageTrend: { day: string; val: number }[];
}

const WEAPONS: Weapon[] = [
    { id: "w1", name: "V9S", class: "LIGHT", type: "Pistol", pickRate: 18.4, avgDmg: 2400, tier: "S", killRate: 1.8, accuracy: 48, trend: "up", winRate: 51.2, bestPairing: "Stun Gun", avgKills: 14.2, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 100 }, { dist: "20m", dmg: 75 }, { dist: "30m+", dmg: 40 }], usageTrend: [{ day: "Mon", val: 15 }, { day: "Tue", val: 16 }, { day: "Wed", val: 18.4 }] },
    { id: "w2", name: "FCAR", class: "MEDIUM", type: "Assault Rifle", pickRate: 32.1, avgDmg: 4100, tier: "S", killRate: 2.1, accuracy: 35, trend: "flat", winRate: 53.4, bestPairing: "Defibrillator", avgKills: 18.5, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 100 }, { dist: "20m", dmg: 90 }, { dist: "30m+", dmg: 80 }], usageTrend: [{ day: "Mon", val: 32 }, { day: "Tue", val: 32 }, { day: "Wed", val: 32.1 }] },
    { id: "w3", name: "AKM", class: "MEDIUM", type: "Assault Rifle", pickRate: 28.5, avgDmg: 3800, tier: "A", killRate: 1.7, accuracy: 28, trend: "down", winRate: 50.1, bestPairing: "Healing Beam", avgKills: 15.2, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 100 }, { dist: "20m", dmg: 85 }, { dist: "30m+", dmg: 60 }], usageTrend: [{ day: "Mon", val: 30 }, { day: "Tue", val: 29 }, { day: "Wed", val: 28.5 }] },
    { id: "w4", name: "Lewis Gun", class: "HEAVY", type: "LMG", pickRate: 25.4, avgDmg: 4800, tier: "S", killRate: 2.3, accuracy: 22, trend: "up", winRate: 54.2, bestPairing: "Dome Shield", avgKills: 21.0, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 100 }, { dist: "20m", dmg: 95 }, { dist: "30m+", dmg: 85 }], usageTrend: [{ day: "Mon", val: 22 }, { day: "Tue", val: 24 }, { day: "Wed", val: 25.4 }] },
    { id: "w5", name: "XP-54", class: "LIGHT", type: "SMG", pickRate: 15.2, avgDmg: 2800, tier: "A", killRate: 1.5, accuracy: 42, trend: "up", winRate: 49.8, bestPairing: "Cloaking Device", avgKills: 12.5, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 80 }, { dist: "20m", dmg: 50 }, { dist: "30m+", dmg: 20 }], usageTrend: [{ day: "Mon", val: 12 }, { day: "Tue", val: 14 }, { day: "Wed", val: 15.2 }] },
    { id: "w6", name: "SA1216", class: "HEAVY", type: "Shotgun", pickRate: 12.8, avgDmg: 3200, tier: "A", killRate: 1.9, accuracy: 65, trend: "down", winRate: 51.5, bestPairing: "Mesh Shield", avgKills: 16.8, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 40 }, { dist: "20m", dmg: 10 }, { dist: "30m+", dmg: 0 }], usageTrend: [{ day: "Mon", val: 15 }, { day: "Tue", val: 13 }, { day: "Wed", val: 12.8 }] },
    { id: "w7", name: "Riot Shield", class: "MEDIUM", type: "Melee", pickRate: 4.2, avgDmg: 1500, tier: "C", killRate: 0.8, accuracy: 100, trend: "flat", winRate: 45.2, bestPairing: "Healing Beam", avgKills: 6.5, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 0 }, { dist: "20m", dmg: 0 }, { dist: "30m+", dmg: 0 }], usageTrend: [{ day: "Mon", val: 4 }, { day: "Tue", val: 4.1 }, { day: "Wed", val: 4.2 }] },
    { id: "w8", name: "Dagger", class: "LIGHT", type: "Melee", pickRate: 8.5, avgDmg: 1200, tier: "B", killRate: 1.4, accuracy: 100, trend: "up", winRate: 48.5, bestPairing: "Evasive Dash", avgKills: 11.2, damageFalloff: [{ dist: "0m", dmg: 100 }, { dist: "10m", dmg: 0 }, { dist: "20m", dmg: 0 }, { dist: "30m+", dmg: 0 }], usageTrend: [{ day: "Mon", val: 6 }, { day: "Tue", val: 7 }, { day: "Wed", val: 8.5 }] },
];

const getTierColor = (tier: string) => {
    switch (tier) {
        case 'S': return 'text-neon-yellow drop-shadow-[0_0_6px_#facc15]';
        case 'A': return 'text-neon-red drop-shadow-[0_0_6px_#ef4444]';
        case 'B': return 'text-white drop-shadow-[0_0_6px_white]';
        default: return 'text-white/50';
    }
};

export default function WeaponMeta() {
    const [selectedWeapon, setSelectedWeapon] = useState<Weapon | null>(null);

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-8 md:mb-12">
                <h1 className="font-orbitron font-black text-2xl sm:text-4xl md:text-5xl uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                    <Crosshair className="w-7 h-7 md:w-10 md:h-10 text-neon-yellow shrink-0" />
                    Weapon <span className="text-neon-yellow">Armory</span>
                </h1>
                <p className="font-rajdhani text-white/50 text-base md:text-xl tracking-wider uppercase">
                    Current weapon usage statistics and tier rankings
                </p>
            </div>

            <MetaInsightsPanel />

            <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                <div className="h-1 w-8 bg-neon-yellow" /> Tier Rankings
            </h2>

            {/* Weapon Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6 mb-12 md:mb-16">
                {WEAPONS.sort((a, b) => b.pickRate - a.pickRate).map((weapon, idx) => {
                    const isSTier = weapon.tier === "S";
                    const classTheme = weapon.class === "HEAVY" ? "red" : weapon.class === "LIGHT" ? "yellow" : "white";
                    const borderTargetColor = isSTier ? "yellow" : classTheme === "red" ? "red" : "yellow";

                    return (
                        <motion.div key={weapon.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                            <GlowingBorder color={borderTargetColor} angles="tl-br" className="w-full h-full">
                                <div onClick={() => setSelectedWeapon(weapon)} className="p-3 md:p-6 bg-deep-panel hover:bg-white/5 cursor-pointer transition-colors group relative overflow-hidden flex flex-col h-full">
                                    {/* Tier Badge */}
                                    <div className={`absolute top-0 right-0 w-8 h-8 md:w-12 md:h-12 flex items-center justify-center font-orbitron font-bold text-base md:text-xl clip-angled-br bg-black/50 border-l border-b border-white/10 ${getTierColor(weapon.tier)}`}>
                                        {weapon.tier}
                                    </div>

                                    <h3 className="font-orbitron font-bold text-base md:text-2xl text-white mb-1 group-hover:text-neon-yellow transition-colors relative z-10 w-3/4 leading-tight">
                                        {weapon.name}
                                    </h3>

                                    <div className="flex items-center gap-1 mb-3 md:mb-6 flex-wrap">
                                        <span className={`px-1.5 py-0.5 text-[10px] md:text-xs font-rajdhani font-bold uppercase ${classTheme === 'red' ? 'bg-neon-red/20 text-neon-red' : classTheme === 'yellow' ? 'bg-neon-yellow/20 text-neon-yellow' : 'bg-white/20 text-white'}`}>
                                            {weapon.class}
                                        </span>
                                        <span className="text-white/50 text-[10px] md:text-xs font-rajdhani uppercase">{weapon.type}</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-x-2 gap-y-2 md:gap-4 mt-auto">
                                        {[
                                            { l: "Pick", v: `${weapon.pickRate}%`, trend: weapon.trend },
                                            { l: "Damage", v: weapon.avgDmg.toLocaleString() },
                                            { l: "K/Rate", v: weapon.killRate },
                                            { l: "Acc", v: `${weapon.accuracy}%` },
                                        ].map(s => (
                                            <div key={s.l}>
                                                <span className="block text-[9px] md:text-xs text-white/50 uppercase font-rajdhani">{s.l}</span>
                                                <div className="flex items-center gap-1">
                                                    <span className="font-orbitron font-bold text-xs md:text-lg">{s.v}</span>
                                                    {s.trend === 'up' && <TrendingUp className="w-3 h-3 text-neon-yellow" />}
                                                    {s.trend === 'down' && <TrendingDown className="w-3 h-3 text-neon-red" />}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-3 w-full flex items-center justify-center border border-white/10 py-1.5 text-[10px] md:text-xs font-rajdhani uppercase tracking-widest text-white/30 group-hover:text-neon-yellow group-hover:border-neon-yellow/30 transition-colors">
                                        View Analytics
                                    </div>
                                </div>
                            </GlowingBorder>
                        </motion.div>
                    );
                })}
            </div>

            {/* Weapon Detail Modal */}
            <AnimatePresence>
                {selectedWeapon && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-deep-black/90 backdrop-blur-sm"
                        onClick={(e) => { if (e.target === e.currentTarget) setSelectedWeapon(null); }}
                    >
                        <motion.div
                            initial={{ y: "100%", opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: "100%", opacity: 0 }}
                            transition={{ type: "spring", bounce: 0.2 }}
                            className="w-full sm:max-w-5xl max-h-[95vh] overflow-y-auto bg-deep-panel border-t sm:border border-white/10 sm:clip-angled shadow-2xl relative rounded-t-2xl sm:rounded-none"
                        >
                            {/* Handle bar for mobile */}
                            <div className="flex justify-center pt-3 sm:hidden">
                                <div className="w-12 h-1 bg-white/20 rounded-full" />
                            </div>

                            <button onClick={() => setSelectedWeapon(null)} className="absolute top-4 right-4 p-2 text-white/50 hover:text-white bg-black/50 hover:bg-white/10 transition-colors z-10">
                                <X className="w-5 h-5 md:w-6 md:h-6" />
                            </button>

                            <div className="p-5 md:p-12">
                                <div className="flex flex-col gap-4 md:gap-6 mb-8 md:mb-12 border-b border-white/10 pb-8 md:pb-12">
                                    <div className="flex items-start gap-4">
                                        <div>
                                            <h2 className="font-orbitron font-black text-3xl md:text-6xl uppercase tracking-widest text-white">
                                                {selectedWeapon.name}
                                            </h2>
                                            <div className="flex items-center gap-3 mt-2">
                                                <span className="px-2 py-0.5 font-rajdhani font-bold uppercase tracking-widest bg-white/10 text-white text-sm">{selectedWeapon.class}</span>
                                                <span className="font-rajdhani uppercase tracking-widest text-white/50 text-sm">{selectedWeapon.type}</span>
                                                <div className={`font-orbitron font-black text-2xl ${getTierColor(selectedWeapon.tier)}`}>{selectedWeapon.tier}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3 md:gap-6">
                                        {[
                                            { l: "Win Rate", v: `${selectedWeapon.winRate}%`, c: selectedWeapon.winRate > 50 ? 'text-neon-yellow' : 'text-white' },
                                            { l: "Avg Kills", v: selectedWeapon.avgKills, c: 'text-white' },
                                            { l: "Best Pairing", v: selectedWeapon.bestPairing, c: 'text-neon-yellow' },
                                        ].map(s => (
                                            <div key={s.l}>
                                                <span className="block font-rajdhani text-white/50 uppercase tracking-widest text-[10px] md:text-xs mb-0.5">{s.l}</span>
                                                <span className={`font-orbitron font-bold text-base md:text-2xl break-words ${s.c}`}>{s.v}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                    <div className="bg-black/30 border border-white/5 p-4 md:p-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Activity className="w-4 h-4 md:w-5 md:h-5 text-neon-red" />
                                            <h3 className="font-rajdhani uppercase tracking-widest text-white/70 text-sm">Damage Falloff</h3>
                                        </div>
                                        <div className="h-48 md:h-64">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={selectedWeapon.damageFalloff} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                                    <defs>
                                                        <linearGradient id="dmgGradient" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                                    <XAxis dataKey="dist" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                                                    <YAxis stroke="rgba(255,255,255,0.4)" tickFormatter={(v) => v + "%"} tick={{ fontSize: 11 }} />
                                                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0 }} />
                                                    <Area type="monotone" dataKey="dmg" stroke="#ef4444" strokeWidth={2} fill="url(#dmgGradient)" />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    <div className="bg-black/30 border border-white/5 p-4 md:p-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-neon-yellow" />
                                            <h3 className="font-rajdhani uppercase tracking-widest text-white/70 text-sm">Pick Rate Trend</h3>
                                        </div>
                                        <div className="h-48 md:h-64">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={selectedWeapon.usageTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                                                    <YAxis domain={['auto', 'auto']} stroke="rgba(255,255,255,0.4)" tickFormatter={(v) => v + "%"} tick={{ fontSize: 11 }} />
                                                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0 }} />
                                                    <Line type="monotone" dataKey="val" stroke="#facc15" strokeWidth={3} dot={{ fill: '#facc15', r: 4 }} activeDot={{ r: 6 }} />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
