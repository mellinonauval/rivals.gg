"use client";

import { motion } from "framer-motion";
import { TrendingUp, Crosshair, Users, Package } from "lucide-react";
import { GlowingBorder } from "@/components/ui/GlowingBorder";

const INSIGHTS = [
    {
        id: "class",
        label: "Most Picked Class",
        value: "MEDIUM",
        subtext: "52.4% Pick Rate",
        icon: Users,
        color: "white",
    },
    {
        id: "weapon",
        label: "Top Weapon",
        value: "FCAR",
        subtext: "32.1% Usage",
        icon: Crosshair,
        color: "yellow",
    },
    {
        id: "gadget",
        label: "Meta Gadget",
        value: "Defibrillator",
        subtext: "85.2% Win Rate",
        icon: Package,
        color: "white",
    },
    {
        id: "rising",
        label: "Fastest Rising",
        value: "XP-54",
        subtext: "+12% This Week",
        icon: TrendingUp,
        color: "red",
    },
];

export function MetaInsightsPanel() {
    return (
        <div className="w-full mb-12">
            <h2 className="font-rajdhani text-white/50 uppercase tracking-[0.2em] text-sm mb-4">
                Global Meta Insights — This Week
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {INSIGHTS.map((insight, idx) => {
                    const Icon = insight.icon;
                    const themeColor = insight.color === "yellow" ? "text-neon-yellow" : insight.color === "red" ? "text-neon-red" : "text-white";

                    return (
                        <motion.div
                            key={insight.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1, duration: 0.5 }}
                        >
                            <GlowingBorder color={insight.color as "yellow" | "red" | "white"} angles="tl-br" className="w-full h-full">
                                <div className="bg-deep-panel/80 p-5 flex items-center gap-4 hover:bg-white/5 transition-colors group">
                                    <div className={`p-3 bg-black/50 clip-angled-tl ${themeColor} group-hover:scale-110 transition-transform`}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <span className="block font-rajdhani text-white/40 uppercase text-xs tracking-widest mb-1">
                                            {insight.label}
                                        </span>
                                        <span className={`block font-orbitron font-bold text-xl tracking-wider ${themeColor}`}>
                                            {insight.value}
                                        </span>
                                        <span className="block font-rajdhani text-white/60 text-xs mt-1">
                                            {insight.subtext}
                                        </span>
                                    </div>
                                </div>
                            </GlowingBorder>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
