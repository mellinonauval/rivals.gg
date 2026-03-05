"use client";

import { motion } from "framer-motion";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { MetaInsightsPanel } from "@/components/meta/MetaInsightsPanel";
import { Package, Zap, Shield, HeartPulse } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface Gadget {
    id: string; name: string; class: "LIGHT" | "MEDIUM" | "HEAVY" | "ALL";
    pickRate: number; winRate: number; type: "Lethal" | "Tactical" | "Support"; effectiveness: number;
}

const GADGETS: Gadget[] = [
    { id: "g1", name: "Defibrillator", class: "MEDIUM", pickRate: 85.2, winRate: 54.1, type: "Support", effectiveness: 98 },
    { id: "g2", name: "RPG-7", class: "HEAVY", pickRate: 78.4, winRate: 52.8, type: "Lethal", effectiveness: 92 },
    { id: "g3", name: "Stun Gun", class: "LIGHT", pickRate: 64.5, winRate: 49.2, type: "Tactical", effectiveness: 85 },
    { id: "g4", name: "Jump Pad", class: "MEDIUM", pickRate: 62.1, winRate: 51.5, type: "Tactical", effectiveness: 88 },
    { id: "g5", name: "Dome Shield", class: "HEAVY", pickRate: 58.7, winRate: 53.4, type: "Support", effectiveness: 90 },
    { id: "g6", name: "Breach Charge", class: "LIGHT", pickRate: 45.2, winRate: 48.9, type: "Lethal", effectiveness: 74 },
    { id: "g7", name: "Gas Mine", class: "ALL", pickRate: 38.5, winRate: 50.1, type: "Tactical", effectiveness: 81 },
    { id: "g8", name: "Goo Grenade", class: "ALL", pickRate: 35.8, winRate: 51.2, type: "Tactical", effectiveness: 76 },
];

const POPULARITY_DATA = GADGETS.slice(0, 5).map(g => ({ name: g.name.split(" ")[0], popularity: g.pickRate }));

const CLASS_USAGE_DATA = [
    { name: 'LIGHT', value: 25, color: '#facc15' },
    { name: 'MEDIUM', value: 45, color: '#ffffff' },
    { name: 'HEAVY', value: 30, color: '#ef4444' },
];

const COMBOS = [
    { id: "c1", role: "LIGHT", theme: "yellow" as const, title: "Ghost Assassin", elements: ["Evasive Dash", "Cloaking Device", "Stun Gun"], winRate: 51.2, icon: Zap },
    { id: "c2", role: "MEDIUM", theme: "white" as const, title: "Combat Medic", elements: ["Healing Beam", "Defibrillator", "Jump Pad"], winRate: 55.4, icon: HeartPulse },
    { id: "c3", role: "HEAVY", theme: "red" as const, title: "Immovable Object", elements: ["Mesh Shield", "Dome Shield", "RPG-7"], winRate: 54.8, icon: Shield },
];

export default function GadgetMeta() {
    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-8 md:mb-12">
                <h1 className="font-orbitron font-black text-2xl sm:text-4xl md:text-5xl uppercase tracking-widest text-white mb-2 flex items-center gap-3">
                    <Package className="w-7 h-7 md:w-10 md:h-10 text-neon-yellow shrink-0" />
                    Gadget <span className="text-neon-yellow">Telemetry</span>
                </h1>
                <p className="font-rajdhani text-white/50 text-base md:text-xl tracking-wider uppercase">
                    Utility effectiveness and loadout trends
                </p>
            </div>

            <MetaInsightsPanel />

            {/* Best Loadout Combos */}
            <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                <div className="h-1 w-8 bg-neon-yellow" /> Best Loadout Combos
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-12 md:mb-16">
                {COMBOS.map((combo, idx) => {
                    const Icon = combo.icon;
                    const TextColor = combo.theme === 'red' ? 'text-neon-red' : combo.theme === 'yellow' ? 'text-neon-yellow' : 'text-white';
                    return (
                        <motion.div
                            key={combo.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.15, duration: 0.5 }}
                            whileHover={{ y: -5 }}
                        >
                            <GlowingBorder color={combo.theme} angles="tr-bl" className="w-full h-full">
                                <div className="p-5 md:p-8 bg-black/60 backdrop-blur-md relative overflow-hidden group h-full flex flex-col">
                                    <Icon className={`absolute -right-4 -bottom-4 w-24 h-24 md:w-32 md:h-32 opacity-5 group-hover:opacity-10 transition-opacity ${TextColor}`} />

                                    <div className="flex items-center gap-3 mb-3">
                                        <span className={`px-2 py-0.5 text-xs font-rajdhani font-bold uppercase tracking-widest bg-white/10 ${TextColor}`}>{combo.role}</span>
                                        <span className="font-rajdhani text-white/50 uppercase text-xs tracking-widest">Meta Synergy</span>
                                    </div>

                                    <h3 className={`font-orbitron font-black text-lg md:text-2xl mb-4 ${TextColor}`}>{combo.title}</h3>

                                    <div className="flex flex-col gap-1.5 mb-6 flex-1">
                                        {combo.elements.map((item, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${combo.theme === 'red' ? 'bg-neon-red' : combo.theme === 'yellow' ? 'bg-neon-yellow' : 'bg-white'}`} />
                                                <span className="font-rajdhani text-white/80 uppercase tracking-wider text-sm">{item}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-auto border-t border-white/10 pt-3 flex justify-between items-center">
                                        <span className="font-rajdhani text-white/40 uppercase tracking-widest text-xs">Win Rate</span>
                                        <span className="font-orbitron font-bold text-lg md:text-xl text-white">{combo.winRate}%</span>
                                    </div>
                                </div>
                            </GlowingBorder>
                        </motion.div>
                    );
                })}
            </div>

            {/* Analytics Grid */}
            <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                <div className="h-1 w-8 bg-white" /> Utility Equipment
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-16">
                {/* Charts */}
                <div className="lg:col-span-1 flex flex-col gap-4 md:gap-6">
                    <GlowingBorder color="white" angles="tr" className="w-full h-56 md:h-72">
                        <div className="p-4 md:p-6 h-full flex flex-col bg-deep-panel">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-3">Top 5 Gadget Popularity</h3>
                            <div className="flex-1 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={POPULARITY_DATA} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                                        <XAxis type="number" domain={[0, 100]} stroke="rgba(255,255,255,0.2)" fontSize={11} tickFormatter={(v) => `${v}%`} />
                                        <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.8)" fontSize={11} fontFamily="var(--font-rajdhani)" width={60} />
                                        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0, padding: '4px 8px' }} />
                                        <Bar dataKey="popularity" fill="#ffffff" radius={[0, 4, 4, 0]} barSize={14}>
                                            {POPULARITY_DATA.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={index === 0 ? '#facc15' : 'rgba(255,255,255,0.6)'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </GlowingBorder>

                    <GlowingBorder color="white" angles="bl" className="w-full h-56 md:h-72">
                        <div className="p-4 md:p-6 h-full flex flex-col bg-deep-panel">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-3">Gadget Usage by Class</h3>
                            <div className="flex-1 w-full relative flex">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={CLASS_USAGE_DATA} cx="40%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value" stroke="none">
                                            {CLASS_USAGE_DATA.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                        </Pie>
                                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                        <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0, padding: '4px 8px' }} formatter={(val: any) => `${val}%`} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-1.5">
                                    {CLASS_USAGE_DATA.map(d => (
                                        <div key={d.name} className="flex items-center gap-1.5">
                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                                            <span className="font-rajdhani text-[10px] text-white/60 uppercase">{d.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </GlowingBorder>
                </div>

                {/* Gadget Cards Grid */}
                <div className="lg:col-span-2 grid grid-cols-2 gap-3 md:gap-4">
                    {GADGETS.sort((a, b) => b.pickRate - a.pickRate).map((gadget, idx) => {
                        const themeColor = gadget.class === "HEAVY" ? "red" : gadget.class === "LIGHT" ? "yellow" : gadget.class === "MEDIUM" ? "white" : "yellow";
                        return (
                            <motion.div
                                key={gadget.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.05 }}
                                whileHover={{ y: -4 }}
                            >
                                <div className="bg-deep-panel border border-white/10 clip-angled hover:border-white/30 transition-colors p-3 md:p-5 relative overflow-hidden group h-full flex flex-col">
                                    <div className={`absolute -inset-4 opacity-0 group-hover:opacity-20 blur-2xl transition-opacity duration-500 rounded-full ${themeColor === 'red' ? 'bg-neon-red' : themeColor === 'yellow' ? 'bg-neon-yellow' : 'bg-white'}`} style={{ transform: "translateZ(0)" }} />

                                    <div className="relative z-10 flex flex-col h-full">
                                        <div className="flex justify-between items-start mb-3">
                                            <h3 className="font-orbitron font-bold text-sm md:text-xl text-white group-hover:text-neon-yellow transition-colors leading-tight pr-2">
                                                {gadget.name}
                                            </h3>
                                            <span className={`px-1.5 py-0.5 text-[9px] md:text-[10px] font-rajdhani font-bold uppercase shrink-0 ${themeColor === 'red' ? 'bg-neon-red/20 text-neon-red' : themeColor === 'yellow' ? 'bg-neon-yellow/20 text-neon-yellow' : 'bg-white/20 text-white'}`}>
                                                {gadget.class}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-3 gap-y-2 mt-auto">
                                            <div>
                                                <span className="block text-[9px] text-white/40 uppercase font-rajdhani">Pick Rate</span>
                                                <span className="font-orbitron font-bold text-xs md:text-[15px]">{gadget.pickRate}%</span>
                                            </div>
                                            <div>
                                                <span className="block text-[9px] text-white/40 uppercase font-rajdhani">Win Rate</span>
                                                <span className={`font-orbitron font-bold text-xs md:text-[15px] ${gadget.winRate > 50 ? 'text-neon-yellow' : 'text-white'}`}>{gadget.winRate}%</span>
                                            </div>
                                            <div className="col-span-2">
                                                <span className="block text-[9px] text-white/40 uppercase font-rajdhani mb-0.5">Effectiveness</span>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                                                        <div className="h-full bg-white transition-all duration-1000" style={{ width: `${gadget.effectiveness}%` }} />
                                                    </div>
                                                    <span className="font-orbitron font-bold text-[10px] text-white/80">{gadget.effectiveness}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
