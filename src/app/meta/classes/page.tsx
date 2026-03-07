"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
    AreaChart, Area, CartesianGrid, LineChart, Line, Legend,
} from "recharts";
import { GlowingBorder } from "@/components/ui/GlowingBorder";
import { MetaInsightsPanel } from "@/components/meta/MetaInsightsPanel";
import { Crosshair, Package, Activity, ChevronRight, X, Shield, Zap, Target } from "lucide-react";

// ─── Data ────────────────────────────────────────────────────────────────────

const CLASS_STATS = [
    {
        id: "LIGHT",
        icon: Zap,
        themeColor: "yellow" as const,
        hexColor: "#FF6A00",
        stats: { pickRate: 18.5, winRate: 48.2, avgDmg: 3100, avgObj: 850, revives: 1.2, time: "1m 45s" },
        details: {
            weapons: ["XP-54", "V9S", "M11"],
            gadgets: ["Stun Gun", "Glitch Grenade", "Breach Charge"],
            loadout: "XP-54 + Stun Gun + Breach Charge",
            playstyle: "Hit & Run / Flanker",
        },
    },
    {
        id: "MEDIUM",
        icon: Shield,
        themeColor: "white" as const,
        hexColor: "#ffffff",
        stats: { pickRate: 52.4, winRate: 52.4, avgDmg: 4500, avgObj: 2100, revives: 6.8, time: "3m 12s" },
        details: {
            weapons: ["FCAR", "AKM", "Model 1887"],
            gadgets: ["Defibrillator", "Jump Pad", "Gas Mine"],
            loadout: "FCAR + Defibrillator + Jump Pad",
            playstyle: "Support / Core",
        },
    },
    {
        id: "HEAVY",
        icon: Target,
        themeColor: "red" as const,
        hexColor: "#ef4444",
        stats: { pickRate: 29.1, winRate: 51.1, avgDmg: 5800, avgObj: 1800, revives: 2.1, time: "4m 05s" },
        details: {
            weapons: ["Lewis Gun", "M60", "SA1216"],
            gadgets: ["RPG-7", "Dome Shield", "Barricade"],
            loadout: "M60 + RPG-7 + Dome Shield",
            playstyle: "Anchor / Destruction",
        },
    },
];

// per-class radar data
const RADAR_BY_CLASS: Record<string, { subject: string; value: number }[]> = {
    LIGHT: [
        { subject: "Mobility", value: 100 },
        { subject: "Health", value: 30 },
        { subject: "Damage/Sec", value: 90 },
        { subject: "Utility", value: 40 },
        { subject: "Destruction", value: 20 },
    ],
    MEDIUM: [
        { subject: "Mobility", value: 60 },
        { subject: "Health", value: 60 },
        { subject: "Damage/Sec", value: 70 },
        { subject: "Utility", value: 90 },
        { subject: "Destruction", value: 50 },
    ],
    HEAVY: [
        { subject: "Mobility", value: 30 },
        { subject: "Health", value: 100 },
        { subject: "Damage/Sec", value: 85 },
        { subject: "Utility", value: 60 },
        { subject: "Destruction", value: 100 },
    ],
};

const WIN_RATE_TREND: Record<string, { week: string; rate: number }[]> = {
    LIGHT: [
        { week: "W1", rate: 46.5 },
        { week: "W2", rate: 47.1 },
        { week: "W3", rate: 47.9 },
        { week: "W4", rate: 48.2 },
    ],
    MEDIUM: [
        { week: "W1", rate: 51.8 },
        { week: "W2", rate: 52.0 },
        { week: "W3", rate: 51.5 },
        { week: "W4", rate: 52.4 },
    ],
    HEAVY: [
        { week: "W1", rate: 49.8 },
        { week: "W2", rate: 50.3 },
        { week: "W3", rate: 50.9 },
        { week: "W4", rate: 51.1 },
    ],
};

const DAMAGE_DIST: Record<string, { range: string; pct: number }[]> = {
    LIGHT: [
        { range: "0-2k", pct: 40 },
        { range: "2k-4k", pct: 35 },
        { range: "4k-6k", pct: 20 },
        { range: "6k+", pct: 5 },
    ],
    MEDIUM: [
        { range: "0-2k", pct: 15 },
        { range: "2k-4k", pct: 45 },
        { range: "4k-6k", pct: 30 },
        { range: "6k+", pct: 10 },
    ],
    HEAVY: [
        { range: "0-2k", pct: 5 },
        { range: "2k-4k", pct: 15 },
        { range: "4k-6k", pct: 45 },
        { range: "6k+", pct: 35 },
    ],
};

// global chart data
const GLOBAL_RADAR = [
    { subject: "Mobility", LIGHT: 100, MEDIUM: 60, HEAVY: 30 },
    { subject: "Health", LIGHT: 30, MEDIUM: 60, HEAVY: 100 },
    { subject: "Damage/Sec", LIGHT: 90, MEDIUM: 70, HEAVY: 85 },
    { subject: "Utility", LIGHT: 40, MEDIUM: 90, HEAVY: 60 },
    { subject: "Destruction", LIGHT: 20, MEDIUM: 50, HEAVY: 100 },
];

const METRIC_DATA = [
    { name: "LIGHT", winRate: 48.2, pickRate: 18.5 },
    { name: "MEDIUM", winRate: 52.4, pickRate: 52.4 },
    { name: "HEAVY", winRate: 51.1, pickRate: 29.1 },
];

const DAMAGE_DISTRIBUTION = [
    { range: "0-2k", LIGHT: 40, MEDIUM: 15, HEAVY: 5 },
    { range: "2k-4k", LIGHT: 35, MEDIUM: 45, HEAVY: 15 },
    { range: "4k-6k", LIGHT: 20, MEDIUM: 30, HEAVY: 45 },
    { range: "6k+", LIGHT: 5, MEDIUM: 10, HEAVY: 35 },
];

// ─── Tooltip ─────────────────────────────────────────────────────────────────

const ChartTooltipStyle = {
    contentStyle: {
        backgroundColor: "#111",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 0,
        fontFamily: "var(--font-rajdhani)",
        fontSize: 12,
        color: "#fff",
    },
};

// ─── Class Detail Modal ───────────────────────────────────────────────────────

function ClassDetailModal({
    cls,
    onClose,
}: {
    cls: (typeof CLASS_STATS)[number];
    onClose: () => void;
}) {
    // ESC to close + body scroll lock
    useEffect(() => {
        document.body.style.overflow = "hidden";
        const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", handler);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handler);
        };
    }, [onClose]);

    // Delay chart rendering until modal animation finishes so
    // ResponsiveContainer can measure real dimensions (not 0/-1).
    const [chartsReady, setChartsReady] = useState(false);

    const color = cls.hexColor;
    const colorText =
        cls.themeColor === "red"
            ? "text-neon-red"
            : cls.themeColor === "yellow"
                ? "text-neon-yellow"
                : "text-white";
    const radarData = RADAR_BY_CLASS[cls.id];
    const winData = WIN_RATE_TREND[cls.id];
    const dmgData = DAMAGE_DIST[cls.id];

    return (
        <>
            {/* Backdrop */}
            <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 flex items-start justify-center p-4 pt-20 md:pt-24"
                onClick={onClose}
            >
                {/* Modal */}
                <motion.div
                    key="modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${cls.id} class analytics`}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    onAnimationComplete={() => setChartsReady(true)}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-[90%] md:w-[70%] max-w-[1100px] max-h-[90vh] flex flex-col overflow-hidden rounded-xl z-50"
                    style={{
                        background: "#0d0d0d",
                        border: `1px solid ${color}AA`,
                        boxShadow: `0 0 0 1px ${color}44, 0 0 60px ${color}24, 0 24px 80px rgba(0,0,0,0.85)`,
                    }}
                >
                    {/* glowing top edge */}
                    <div
                        className="h-[3px] w-full flex-shrink-0 rounded-t-xl"
                        style={{ background: `linear-gradient(90deg, transparent 0%, ${color} 35%, ${color} 65%, transparent 100%)` }}
                    />

                    <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                        {/* Header */}
                        <div
                            className="sticky top-0 z-10 flex items-center justify-between px-6 py-5 border-b border-white/[0.06] rounded-t-xl"
                            style={{ background: "#0d0d0d" }}
                        >
                            <div className="flex items-center gap-4">
                                <div
                                    className="w-1.5 h-10 flex-shrink-0"
                                    style={{ background: color }}
                                />
                                <div>
                                    <p className="font-rajdhani text-white/40 uppercase text-[10px] tracking-[0.3em]">
                                        Class Analysis
                                    </p>
                                    <h2
                                        className={`font-orbitron font-black text-3xl tracking-widest ${colorText}`}
                                    >
                                        {cls.id}
                                    </h2>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-white/30 hover:text-white hover:bg-white/10 transition-all duration-200 rounded-sm"
                                aria-label="Close panel"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="px-6 py-6 space-y-8">
                            {/* Key Stats */}
                            <section>
                                <p className="font-rajdhani text-white/40 uppercase text-[10px] tracking-[0.25em] mb-3">
                                    Key Statistics
                                </p>
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { label: "Pick Rate", value: `${cls.stats.pickRate}%` },
                                        { label: "Win Rate", value: `${cls.stats.winRate}%`, highlight: cls.stats.winRate > 50 },
                                        { label: "Avg Damage", value: cls.stats.avgDmg.toLocaleString() },
                                        { label: "Avg Obj Score", value: cls.stats.avgObj.toLocaleString() },
                                        { label: "Avg Revives", value: cls.stats.revives },
                                        { label: "Survive Time", value: cls.stats.time },
                                    ].map((s) => (
                                        <div
                                            key={s.label}
                                            className="bg-white/[0.03] border border-white/[0.06] p-3 clip-angled-tl"
                                        >
                                            <span className="block font-rajdhani text-white/40 text-[10px] uppercase tracking-widest mb-1">
                                                {s.label}
                                            </span>
                                            <span
                                                className={`font-orbitron font-bold text-lg ${s.highlight ? colorText : "text-white"
                                                    }`}
                                            >
                                                {s.value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Charts — responsive two-column on wider modals */}
                            {chartsReady && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    {/* Radar Chart */}
                                    <section>
                                        <p className="font-rajdhani text-white/40 uppercase text-[10px] tracking-[0.25em] mb-3">
                                            Attribute Radar
                                        </p>
                                        <div
                                            className="border border-white/[0.06] bg-white/[0.02]"
                                            style={{ height: 220 }}
                                        >
                                            <ResponsiveContainer
                                                width="100%"
                                                height="100%"
                                                minWidth={1}
                                                minHeight={1}
                                            >
                                                <RadarChart
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius="65%"
                                                    data={radarData}
                                                >
                                                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                                                    <PolarAngleAxis
                                                        dataKey="subject"
                                                        tick={{
                                                            fill: "rgba(255,255,255,0.45)",
                                                            fontFamily: "var(--font-rajdhani)",
                                                            fontSize: 10,
                                                        }}
                                                    />
                                                    <PolarRadiusAxis
                                                        angle={30}
                                                        domain={[0, 100]}
                                                        tick={false}
                                                        axisLine={false}
                                                    />
                                                    <Radar
                                                        dataKey="value"
                                                        stroke={color}
                                                        fill={color}
                                                        fillOpacity={0.25}
                                                    />
                                                    <Tooltip {...ChartTooltipStyle} />
                                                </RadarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </section>

                                    {/* Win Rate Trend */}
                                    <section>
                                        <p className="font-rajdhani text-white/40 uppercase text-[10px] tracking-[0.25em] mb-3">
                                            Win Rate Trend (Last 4 Weeks)
                                        </p>
                                        <div
                                            className="border border-white/[0.06] bg-white/[0.02]"
                                            style={{ height: 160 }}
                                        >
                                            <ResponsiveContainer
                                                width="100%"
                                                height="100%"
                                                minWidth={1}
                                                minHeight={1}
                                                debounce={100}
                                            >
                                                <LineChart
                                                    data={winData}
                                                    margin={{ top: 12, right: 16, left: -20, bottom: 4 }}
                                                >
                                                    <CartesianGrid
                                                        strokeDasharray="3 3"
                                                        stroke="rgba(255,255,255,0.05)"
                                                        vertical={false}
                                                    />
                                                    <XAxis
                                                        dataKey="week"
                                                        stroke="rgba(255,255,255,0.3)"
                                                        tick={{ fontSize: 11, fontFamily: "var(--font-rajdhani)" }}
                                                    />
                                                    <YAxis
                                                        stroke="rgba(255,255,255,0.3)"
                                                        domain={["auto", "auto"]}
                                                        tickFormatter={(v) => v + "%"}
                                                        tick={{ fontSize: 11, fontFamily: "var(--font-rajdhani)" }}
                                                    />
                                                    <Tooltip
                                                        {...ChartTooltipStyle}
                                                        formatter={(value) => [`${value ?? 0}%`, "Win Rate"]}
                                                    />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="rate"
                                                        stroke={color}
                                                        strokeWidth={2}
                                                        dot={{ fill: color, r: 3 }}
                                                        activeDot={{ r: 5, fill: color }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </section>

                                </div>)}{/* end 2-col chart grid + chartsReady gate */}

                            {/* Damage Distribution — full width */}
                            {chartsReady && (
                                <section>
                                    <p className="font-rajdhani text-white/40 uppercase text-[10px] tracking-[0.25em] mb-3">
                                        Damage Output Distribution
                                    </p>
                                    <div
                                        className="border border-white/[0.06] bg-white/[0.02]"
                                        style={{ height: 160 }}
                                    >
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                            minWidth={1}
                                            minHeight={1}
                                            debounce={100}
                                        >
                                            <BarChart
                                                data={dmgData}
                                                margin={{ top: 8, right: 16, left: -20, bottom: 4 }}
                                            >
                                                <CartesianGrid
                                                    strokeDasharray="3 3"
                                                    stroke="rgba(255,255,255,0.05)"
                                                    vertical={false}
                                                />
                                                <XAxis
                                                    dataKey="range"
                                                    stroke="rgba(255,255,255,0.3)"
                                                    tick={{ fontSize: 11, fontFamily: "var(--font-rajdhani)" }}
                                                />
                                                <YAxis
                                                    stroke="rgba(255,255,255,0.3)"
                                                    tickFormatter={(v) => v + "%"}
                                                    tick={{ fontSize: 11, fontFamily: "var(--font-rajdhani)" }}
                                                />
                                                <Tooltip
                                                    {...ChartTooltipStyle}
                                                    formatter={(value) => [`${value ?? 0}%`, "Players"]}
                                                />
                                                <Bar
                                                    dataKey="pct"
                                                    fill={color}
                                                    fillOpacity={0.8}
                                                    radius={[3, 3, 0, 0]}
                                                    barSize={28}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </section>
                            )}

                            {/* Weapons / Gadgets / Loadout */}
                            <section>
                                <p className="font-rajdhani text-white/40 uppercase text-[10px] tracking-[0.25em] mb-3">
                                    Best Loadout
                                </p>
                                <div className="space-y-3">
                                    {/* weapons */}
                                    <div className="bg-white/[0.03] border border-white/[0.06] p-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Crosshair className={`w-3.5 h-3.5 ${colorText}`} />
                                            <span className="font-rajdhani font-bold uppercase text-white tracking-widest text-xs">
                                                Best Weapons
                                            </span>
                                        </div>
                                        <div className="flex gap-2 flex-wrap">
                                            {cls.details.weapons.map((w) => (
                                                <span
                                                    key={w}
                                                    className="px-2.5 py-1 bg-black/50 text-[11px] font-rajdhani text-white/80 border border-white/10 uppercase tracking-wider"
                                                >
                                                    {w}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* gadgets */}
                                    <div className="bg-white/[0.03] border border-white/[0.06] p-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Package className={`w-3.5 h-3.5 ${colorText}`} />
                                            <span className="font-rajdhani font-bold uppercase text-white tracking-widest text-xs">
                                                Meta Gadgets
                                            </span>
                                        </div>
                                        <div className="flex gap-2 flex-wrap">
                                            {cls.details.gadgets.map((g) => (
                                                <span
                                                    key={g}
                                                    className="px-2.5 py-1 bg-black/50 text-[11px] font-rajdhani text-white/80 border border-white/10 uppercase tracking-wider"
                                                >
                                                    {g}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* recommended loadout */}
                                    <div
                                        className="p-4 border"
                                        style={{ borderColor: `${color}40`, background: `${color}08` }}
                                    >
                                        <div className="flex items-center gap-2 mb-1">
                                            <Activity className={`w-3.5 h-3.5 ${colorText}`} />
                                            <span className="font-rajdhani font-bold uppercase text-white tracking-widest text-xs">
                                                Recommended Loadout
                                            </span>
                                        </div>
                                        <span
                                            className={`font-orbitron font-bold text-sm tracking-wide ${colorText}`}
                                        >
                                            {cls.details.loadout}
                                        </span>
                                        <p className="font-rajdhani text-white/40 text-xs uppercase tracking-wide mt-1">
                                            {cls.details.playstyle}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div >
                </motion.div >
            </motion.div >
        </>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ClassAnalytics() {
    const [selectedClass, setSelectedClass] = useState<string | null>(null);
    const [chartsReady, setChartsReady] = useState(false);
    const selected = CLASS_STATS.find((c) => c.id === selectedClass) ?? null;

    const closeModal = useCallback(() => setSelectedClass(null), []);
    const select = (id: string) => setSelectedClass(id);

    // Ensure charts only render on the client once layout is available
    useEffect(() => {
        setChartsReady(true);
    }, []);

    return (
        <div className="container mx-auto px-4 py-6 md:py-10">

            {/* ── ROW 1 — Page Header ── */}
            <div className="mb-8 md:mb-10">
                <h1 className="font-orbitron font-black text-2xl sm:text-4xl md:text-5xl uppercase tracking-widest text-white mb-2">
                    Class <span className="text-neon-yellow">Meta Analytics</span>
                </h1>
                <p className="font-rajdhani text-white/50 text-base md:text-xl tracking-wider uppercase">
                    Compare combat effectiveness across operator types
                </p>
            </div>

            {/* ── ROW 2 — Meta Filters & Quick Insights ── */}
            <div className="mb-10 md:mb-12">
                <MetaInsightsPanel />
            </div>

            {/* ── ROW 3 — Class Cards ── */}
            <div className="mb-10 md:mb-14">
                <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                    <div className="h-1 w-8 bg-neon-yellow" />
                    Operator Profiles
                    <span className="font-rajdhani text-white/30 text-sm font-normal tracking-widest ml-auto">
                        Click a card to inspect
                    </span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                    {CLASS_STATS.map((cls, idx) => {
                        const isSelected = selectedClass === cls.id;
                        const colorText =
                            cls.themeColor === "red"
                                ? "text-neon-red"
                                : cls.themeColor === "yellow"
                                    ? "text-neon-yellow"
                                    : "text-white";
                        const Icon = cls.icon;

                        return (
                            <motion.div
                                key={cls.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.08, duration: 0.45 }}
                            // no 'layout' prop — cards never resize
                            >
                                <button
                                    className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 rounded-sm"
                                    onClick={() => select(cls.id)}
                                    aria-label={`Inspect ${cls.id} class`}
                                >
                                    <div
                                        className="relative transition-all duration-300"
                                        style={{
                                            boxShadow: isSelected
                                                ? `0 0 0 1.5px ${cls.hexColor}, 0 0 24px ${cls.hexColor}44`
                                                : "none",
                                        }}
                                    >
                                        <GlowingBorder
                                            color={isSelected ? cls.themeColor : "white"}
                                            angles="tr-bl"
                                            className="w-full h-full"
                                        >
                                            <div
                                                className={`bg-deep-panel p-5 md:p-6 flex flex-col h-full transition-colors duration-200 group ${isSelected ? "bg-white/[0.04]" : "hover:bg-white/[0.025]"
                                                    }`}
                                            >
                                                {/* card header */}
                                                <div className="flex items-start justify-between mb-5">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className="p-2.5 clip-angled-tl"
                                                            style={{
                                                                background: `${cls.hexColor}20`,
                                                                border: `1px solid ${cls.hexColor}40`,
                                                            }}
                                                        >
                                                            <Icon
                                                                className="w-5 h-5"
                                                                style={{ color: cls.hexColor }}
                                                            />
                                                        </div>
                                                        <h3
                                                            className={`font-orbitron font-black text-2xl md:text-3xl tracking-widest ${colorText}`}
                                                        >
                                                            {cls.id}
                                                        </h3>
                                                    </div>
                                                    <div
                                                        className={`flex items-center gap-1 font-rajdhani text-xs uppercase tracking-widest transition-colors duration-200 ${isSelected ? colorText : "text-white/30 group-hover:text-white/60"
                                                            }`}
                                                    >
                                                        {isSelected ? "Viewing" : "Inspect"}
                                                        <ChevronRight
                                                            className={`w-3.5 h-3.5 transition-transform duration-300 ${isSelected ? "rotate-90" : "group-hover:translate-x-0.5"
                                                                }`}
                                                        />
                                                    </div>
                                                </div>

                                                {/* stat grid — always visible, no expansion */}
                                                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                                    {[
                                                        { l: "Pick Rate", v: `${cls.stats.pickRate}%` },
                                                        { l: "Win Rate", v: `${cls.stats.winRate}%`, hi: cls.stats.winRate > 50 },
                                                        { l: "Avg Damage", v: cls.stats.avgDmg.toLocaleString() },
                                                        { l: "Avg Obj Score", v: cls.stats.avgObj.toLocaleString() },
                                                        { l: "Avg Revives", v: cls.stats.revives },
                                                        { l: "Survive Time", v: cls.stats.time },
                                                    ].map((s) => (
                                                        <div key={s.l}>
                                                            <span className="block font-rajdhani text-white/40 text-[10px] uppercase tracking-widest">
                                                                {s.l}
                                                            </span>
                                                            <span
                                                                className={`font-orbitron font-bold text-base md:text-lg ${s.hi ? colorText : "text-white"
                                                                    }`}
                                                            >
                                                                {s.v}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* playstyle badge */}
                                                <div className="mt-5 pt-4 border-t border-white/[0.06]">
                                                    <span
                                                        className="inline-block font-rajdhani uppercase text-[10px] tracking-[0.2em] px-2.5 py-1"
                                                        style={{
                                                            color: cls.hexColor,
                                                            border: `1px solid ${cls.hexColor}40`,
                                                            background: `${cls.hexColor}10`,
                                                        }}
                                                    >
                                                        {cls.details.playstyle}
                                                    </span>
                                                </div>
                                            </div>
                                        </GlowingBorder>
                                    </div>
                                </button>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* ── ROW 4 — Meta Visualizations ── */}
            <div className="mb-10 md:mb-14">
                <h2 className="font-orbitron font-bold text-lg md:text-2xl text-white uppercase tracking-wider mb-4 md:mb-6 flex items-center gap-3">
                    <div className="h-1 w-8 bg-neon-red" />
                    Meta Visualizations
                </h2>

                {chartsReady && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
                            {/* Attribute Radar */}
                            <GlowingBorder color="red" angles="tl-br" className="w-full">
                                <div className="p-5 md:p-6 bg-deep-panel" style={{ height: 340 }}>
                                    <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs mb-1">
                                        Attribute Radar — All Classes
                                    </h3>
                                    <div style={{ height: 280 }}>
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                            minWidth={1}
                                            minHeight={1}
                                        >
                                            <RadarChart cx="50%" cy="50%" outerRadius="68%" data={GLOBAL_RADAR}>
                                                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                                                <PolarAngleAxis
                                                    dataKey="subject"
                                                    tick={{
                                                        fill: "rgba(255,255,255,0.45)",
                                                        fontFamily: "var(--font-rajdhani)",
                                                        fontSize: 11,
                                                    }}
                                                />
                                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                                <Radar name="Light" dataKey="LIGHT" stroke="#FF6A00" fill="#FF6A00" fillOpacity={0.22} />
                                                <Radar name="Medium" dataKey="MEDIUM" stroke="#ffffff" fill="#ffffff" fillOpacity={0.18} />
                                                <Radar name="Heavy" dataKey="HEAVY" stroke="#ef4444" fill="#ef4444" fillOpacity={0.22} />
                                                <Legend
                                                    wrapperStyle={{
                                                        fontFamily: "var(--font-rajdhani)",
                                                        fontSize: 11,
                                                        textTransform: "uppercase",
                                                        letterSpacing: "0.1em",
                                                    }}
                                                />
                                                <Tooltip {...ChartTooltipStyle} />
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </GlowingBorder>

                            {/* Pick Rate vs Win Rate */}
                            <GlowingBorder color="yellow" angles="none" className="w-full">
                                <div className="p-5 md:p-6 bg-deep-panel" style={{ height: 340 }}>
                                    <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs mb-1">
                                        Pick Rate vs Win Rate
                                    </h3>
                                    <div style={{ height: 280 }}>
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                            minWidth={1}
                                            minHeight={1}
                                        >
                                            <BarChart data={METRIC_DATA} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                                <XAxis
                                                    dataKey="name"
                                                    stroke="rgba(255,255,255,0.4)"
                                                    tick={{ fontFamily: "var(--font-rajdhani)", fontSize: 11 }}
                                                />
                                                <YAxis
                                                    yAxisId="left"
                                                    stroke="rgba(255,255,255,0.4)"
                                                    tickFormatter={(v) => v + "%"}
                                                    tick={{ fontSize: 11 }}
                                                />
                                                <YAxis
                                                    yAxisId="right"
                                                    orientation="right"
                                                    stroke="rgba(255,255,255,0.2)"
                                                    tickFormatter={(v) => v + "%"}
                                                    tick={{ fontSize: 11 }}
                                                    domain={[40, 60]}
                                                />
                                                <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} {...ChartTooltipStyle} />
                                                <Legend
                                                    wrapperStyle={{
                                                        fontFamily: "var(--font-rajdhani)",
                                                        fontSize: 11,
                                                        textTransform: "uppercase",
                                                        letterSpacing: "0.1em",
                                                    }}
                                                />
                                                <Bar yAxisId="left" dataKey="pickRate" name="Pick Rate" fill="#FF6A00" radius={[4, 4, 0, 0]} barSize={28} />
                                                <Bar yAxisId="right" dataKey="winRate" name="Win Rate" fill="#ffffff" fillOpacity={0.5} radius={[4, 4, 0, 0]} barSize={28} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </GlowingBorder>
                        </div>

                        {/* Damage Distribution */}
                        <GlowingBorder color="white" angles="tr-bl" className="w-full">
                            <div className="p-5 md:p-6 bg-deep-panel" style={{ height: 280 }}>
                                <h3 className="font-rajdhani text-white/50 uppercase tracking-widest text-xs mb-1">
                                    Damage Output Distribution — All Classes
                                </h3>
                                <div style={{ height: 220 }}>
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                        minWidth={1}
                                        minHeight={1}
                                    >
                                        <AreaChart data={DAMAGE_DISTRIBUTION} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorL" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#FF6A00" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#FF6A00" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorM" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorH" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                            <XAxis dataKey="range" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                                            <YAxis stroke="rgba(255,255,255,0.4)" tickFormatter={(v) => v + "%"} tick={{ fontSize: 11 }} />
                                            <Tooltip {...ChartTooltipStyle} />
                                            <Legend
                                                wrapperStyle={{
                                                    fontFamily: "var(--font-rajdhani)",
                                                    fontSize: 11,
                                                    textTransform: "uppercase",
                                                    letterSpacing: "0.1em",
                                                }}
                                            />
                                            <Area type="monotone" dataKey="LIGHT" name="Light" stroke="#FF6A00" strokeWidth={2} fillOpacity={1} fill="url(#colorL)" />
                                            <Area type="monotone" dataKey="MEDIUM" name="Medium" stroke="#ffffff" strokeWidth={2} fillOpacity={1} fill="url(#colorM)" />
                                            <Area type="monotone" dataKey="HEAVY" name="Heavy" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorH)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </GlowingBorder>
                    </>
                )}
            </div>

            {/* ── Modal ── */}
            <AnimatePresence>
                {selected && (
                    <ClassDetailModal
                        key={selected.id}
                        cls={selected}
                        onClose={closeModal}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
