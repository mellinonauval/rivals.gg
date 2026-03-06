"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid } from "recharts";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { MetaInsightsPanel } from "@/components/meta/MetaInsightsPanel";
import { ChevronDown, ChevronUp, Crosshair, Package, Activity } from "lucide-react";

const CLASS_STATS = [
    {
        id: "LIGHT", themeColor: "yellow" as const, hexColor: "#FF6A00",
        stats: { pickRate: 18.5, winRate: 48.2, avgDmg: 3100, avgObj: 850, revives: 1.2, time: "1m 45s" },
        details: { weapons: ["XP-54", "V9S", "M11"], gadgets: ["Stun Gun", "Glitch Grenade", "Breach Charge"], playstyle: "Hit & Run / Flanker" }
    },
    {
        id: "MEDIUM", themeColor: "white" as const, hexColor: "#ffffff",
        stats: { pickRate: 52.4, winRate: 52.4, avgDmg: 4500, avgObj: 2100, revives: 6.8, time: "3m 12s" },
        details: { weapons: ["FCAR", "AKM", "Model 1887"], gadgets: ["Defibrillator", "Jump Pad", "Gas Mine"], playstyle: "Support / Core" }
    },
    {
        id: "HEAVY", themeColor: "red" as const, hexColor: "#ef4444",
        stats: { pickRate: 29.1, winRate: 51.1, avgDmg: 5800, avgObj: 1800, revives: 2.1, time: "4m 05s" },
        details: { weapons: ["Lewis Gun", "M60", "SA1216"], gadgets: ["RPG-7", "Dome Shield", "Barricade"], playstyle: "Anchor / Destruction" }
    }
];

const RADAR_DATA = [
    { subject: 'Mobility', LIGHT: 100, MEDIUM: 60, HEAVY: 30 },
    { subject: 'Health', LIGHT: 30, MEDIUM: 60, HEAVY: 100 },
    { subject: 'Damage/Sec', LIGHT: 90, MEDIUM: 70, HEAVY: 85 },
    { subject: 'Utility', LIGHT: 40, MEDIUM: 90, HEAVY: 60 },
    { subject: 'Destruction', LIGHT: 20, MEDIUM: 50, HEAVY: 100 },
];

const METRIC_DATA = [
    { name: 'LGHT', winRate: 48.2, pickRate: 18.5, fill: '#FF6A00' },
    { name: 'MED', winRate: 52.4, pickRate: 52.4, fill: '#ffffff' },
    { name: 'HVY', winRate: 51.1, pickRate: 29.1, fill: '#ef4444' },
];

const DAMAGE_DISTRIBUTION = [
    { range: '0-2k', LIGHT: 40, MEDIUM: 15, HEAVY: 5 },
    { range: '2k-4k', LIGHT: 35, MEDIUM: 45, HEAVY: 15 },
    { range: '4k-6k', LIGHT: 20, MEDIUM: 30, HEAVY: 45 },
    { range: '6k+', LIGHT: 5, MEDIUM: 10, HEAVY: 35 },
];

export default function ClassAnalytics() {
    const [expandedClass, setExpandedClass] = useState<string | null>(null);

    const toggle = (id: string) => setExpandedClass(prev => prev === id ? null : id);

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-8 md:mb-12">
                <h1 className="font-orbitron font-black text-2xl sm:text-4xl md:text-5xl uppercase tracking-widest text-white mb-2">
                    Class <span className="text-neon-yellow">Meta Analytics</span>
                </h1>
                <p className="font-rajdhani text-white/50 text-base md:text-xl tracking-wider uppercase">
                    Compare combat effectiveness across different operator types
                </p>
            </div>

            <MetaInsightsPanel />

            {/* Operator Profile Cards */}
            <div className="mb-12 md:mb-16">
                <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                    <div className="h-1 w-8 bg-neon-yellow" /> Operator Profiles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                    {CLASS_STATS.map((cls, idx) => {
                        const isExpanded = expandedClass === cls.id;
                        const ColorText = cls.themeColor === 'red' ? 'text-neon-red' : cls.themeColor === 'yellow' ? 'text-neon-yellow' : 'text-white';
                        const ColorGrid = cls.themeColor === 'red' ? 'bg-neon-red/10 border-neon-red/20' : cls.themeColor === 'yellow' ? 'bg-neon-yellow/10 border-neon-yellow/20' : 'bg-white/10 border-white/20';
                        return (
                            <motion.div key={cls.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }} layout>
                                <GlowingBorder color={cls.themeColor} angles="tr-bl" className="w-full h-full">
                                    <div className="bg-deep-panel p-4 md:p-6 flex flex-col h-full cursor-pointer group" onClick={() => toggle(cls.id)}>
                                        <div className="flex justify-between items-start mb-4 md:mb-6">
                                            <h3 className={`font-orbitron font-black text-2xl md:text-3xl tracking-widest ${ColorText}`}>{cls.id}</h3>
                                            <button className="text-white/40 hover:text-white transition-colors">
                                                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-3 mb-4">
                                            {[
                                                { l: "Pick Rate", v: `${cls.stats.pickRate}%`, highlight: false },
                                                { l: "Win Rate", v: `${cls.stats.winRate}%`, highlight: cls.stats.winRate > 50 },
                                                { l: "Avg Damage", v: cls.stats.avgDmg },
                                                { l: "Avg Objective", v: cls.stats.avgObj },
                                                { l: "Avg Revives", v: cls.stats.revives },
                                                { l: "Survive Time", v: cls.stats.time },
                                            ].map(s => (
                                                <div key={s.l}>
                                                    <span className="block font-rajdhani text-white/50 text-[10px] uppercase tracking-widest">{s.l}</span>
                                                    <span className={`font-orbitron font-bold text-base md:text-lg ${s.highlight ? 'text-neon-yellow' : 'text-white'}`}>{s.v}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-2">
                                                    <div className={`p-3 md:p-4 border clip-angled-tl ${ColorGrid}`}>
                                                        <div className="mb-3">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Crosshair className={`w-3 h-3 ${ColorText}`} />
                                                                <span className="font-rajdhani font-bold uppercase text-white tracking-widest text-xs">Best Weapons</span>
                                                            </div>
                                                            <div className="flex gap-1 flex-wrap">
                                                                {cls.details.weapons.map(w => <span key={w} className="px-2 py-0.5 bg-black/50 text-[10px] font-rajdhani text-white/80 border border-white/10 uppercase">{w}</span>)}
                                                            </div>
                                                        </div>
                                                        <div className="mb-3">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Package className={`w-3 h-3 ${ColorText}`} />
                                                                <span className="font-rajdhani font-bold uppercase text-white tracking-widest text-xs">Meta Gadgets</span>
                                                            </div>
                                                            <div className="flex gap-1 flex-wrap">
                                                                {cls.details.gadgets.map(g => <span key={g} className="px-2 py-0.5 bg-black/50 text-[10px] font-rajdhani text-white/80 border border-white/10 uppercase">{g}</span>)}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <Activity className={`w-3 h-3 ${ColorText}`} />
                                                                <span className="font-rajdhani font-bold uppercase text-white tracking-widest text-xs">Playstyle</span>
                                                            </div>
                                                            <span className="text-white/60 font-rajdhani text-xs uppercase tracking-wide">{cls.details.playstyle}</span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </GlowingBorder>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Charts */}
            <div>
                <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                    <div className="h-1 w-8 bg-neon-red" /> Meta Visualizations
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8">
                    {/* Radar */}
                    <GlowingBorder color="red" angles="tl-br" className="w-full h-72 md:h-[400px]">
                        <div className="p-4 md:p-6 h-full flex flex-col">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-2 md:mb-4">Attribute Radar</h3>
                            <div className="flex-1 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={RADAR_DATA}>
                                        <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-rajdhani)', fontSize: 11 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar name="Light" dataKey="LIGHT" stroke="#FF6A00" fill="#FF6A00" fillOpacity={0.25} />
                                        <Radar name="Medium" dataKey="MEDIUM" stroke="#ffffff" fill="#ffffff" fillOpacity={0.3} />
                                        <Radar name="Heavy" dataKey="HEAVY" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                                        <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0 }} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </GlowingBorder>

                    {/* Bar Chart */}
                    <GlowingBorder color="yellow" angles="none" className="w-full h-72 md:h-[400px]">
                        <div className="p-4 md:p-6 h-full flex flex-col">
                            <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-2 md:mb-4">Pick Rate vs Win Rate</h3>
                            <div className="flex-1 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={METRIC_DATA} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" fontFamily="var(--font-rajdhani)" />
                                        <YAxis yAxisId="left" stroke="rgba(255,255,255,0.5)" tickFormatter={(v) => v + "%"} tick={{ fontSize: 11 }} />
                                        <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.2)" tickFormatter={(v) => v + "%"} tick={{ fontSize: 11 }} domain={[40, 60]} />
                                        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0 }} />
                                        <Bar yAxisId="left" dataKey="pickRate" name="Pick Rate" radius={[4, 4, 0, 0]} barSize={30} />
                                        <Bar yAxisId="right" dataKey="winRate" name="Win Rate" fillOpacity={0.5} radius={[4, 4, 0, 0]} barSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </GlowingBorder>
                </div>

                {/* Damage Distribution */}
                <GlowingBorder color="white" angles="tr-bl" className="w-full h-64 md:h-[400px]">
                    <div className="p-4 md:p-6 h-full flex flex-col">
                        <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs md:text-sm mb-2 md:mb-4">Damage Output Distribution</h3>
                        <div className="flex-1 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={DAMAGE_DISTRIBUTION} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorL" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#facc15" stopOpacity={0.3} /><stop offset="95%" stopColor="#facc15" stopOpacity={0} /></linearGradient>
                                        <linearGradient id="colorM" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} /><stop offset="95%" stopColor="#ffffff" stopOpacity={0} /></linearGradient>
                                        <linearGradient id="colorH" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} /></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="range" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} />
                                    <YAxis stroke="rgba(255,255,255,0.5)" tickFormatter={(v) => v + "%"} tick={{ fontSize: 11 }} />
                                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0 }} />
                                    <Area type="monotone" dataKey="LIGHT" stroke="#FF6A00" strokeWidth={2} fillOpacity={1} fill="url(#colorL)" />
                                    <Area type="monotone" dataKey="MEDIUM" stroke="#ffffff" fillOpacity={1} fill="url(#colorM)" />
                                    <Area type="monotone" dataKey="HEAVY" stroke="#ef4444" fillOpacity={1} fill="url(#colorH)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </GlowingBorder>
            </div>
        </div>
    );
}
