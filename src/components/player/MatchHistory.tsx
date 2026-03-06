"use client";

import { motion } from "framer-motion";
import { GlowingBorder } from "@/components/ui/GlowingBorder";

const MOCK_MATCH_HISTORY = [
    { id: "m1", map: "Seoul", mode: "Cashout", result: "WIN", class: "LIGHT", kills: 14, deaths: 8, cash: "$40,000", time: "2h ago" },
    { id: "m2", map: "Monaco", mode: "Bank It", result: "LOSS", class: "LIGHT", kills: 22, deaths: 15, cash: "$12,000", time: "5h ago" },
    { id: "m3", map: "Las Vegas", mode: "Tournament", result: "WIN", class: "MEDIUM", kills: 18, deaths: 9, cash: "$60,000", time: "1d ago" },
    { id: "m4", map: "Skyway Stadium", mode: "Cashout", result: "WIN", class: "LIGHT", kills: 11, deaths: 4, cash: "$35,000", time: "1d ago" },
    { id: "m5", map: "Seoul", mode: "Tournament", result: "LOSS", class: "HEAVY", kills: 15, deaths: 12, cash: "$10,000", time: "2d ago" },
];

export function MatchHistory() {
    return (
        <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {MOCK_MATCH_HISTORY.map((match, idx) => {
                const isWin = match.result === "WIN";
                const resultColor = isWin ? "text-neon-yellow" : "text-neon-red";

                return (
                    <motion.div
                        key={match.id}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ delay: idx * 0.05 }}
                    >
                        <GlowingBorder color={isWin ? "yellow" : "red"} angles="tl-br" className="w-full">
                            <div className="flex flex-col sm:flex-row items-center justify-between p-4 gap-4 bg-deep-panel/50">
                                {/* Result & Map */}
                                <div className="flex items-center gap-4 w-full sm:w-auto">
                                    <div className={`w-2 h-12 ${isWin ? 'bg-neon-yellow box-shadow-neon-yellow' : 'bg-neon-red box-shadow-neon-red'}`} />
                                    <div>
                                        <h4 className={`font-orbitron font-bold text-xl ${resultColor}`}>
                                            {match.result}
                                        </h4>
                                        <span className="font-rajdhani text-white/50 text-sm uppercase tracking-widest block -mt-1">
                                            {match.mode} • {match.time}
                                        </span>
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="flex-1 flex justify-between items-center w-full px-4 border-l border-white/5 pl-4 sm:ml-4">
                                    <div className="flex flex-col">
                                        <span className="font-rajdhani text-white/50 uppercase text-xs tracking-widest">Location</span>
                                        <span className="font-orbitron font-semibold text-white">{match.map}</span>
                                    </div>

                                    <div className="flex flex-col text-right">
                                        <span className="font-rajdhani text-white/50 uppercase text-xs tracking-widest">Class</span>
                                        <span className={`font-orbitron font-bold ${match.class === 'LIGHT' ? 'text-neon-yellow' : match.class === 'HEAVY' ? 'text-neon-red' : 'text-white'}`}>
                                            {match.class}
                                        </span>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="flex items-center gap-6 w-full sm:w-auto bg-black/30 p-2 sm:px-4 shrink-0 justify-center">
                                    <div className="flex flex-col items-center">
                                        <span className="font-rajdhani text-white/50 uppercase text-[10px] tracking-widest">K/D</span>
                                        <span className="font-orbitron font-bold text-lg">{match.kills}<span className="text-white/30 text-sm">/{match.deaths}</span></span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className="font-rajdhani text-neon-yellow/70 uppercase text-[10px] tracking-widest">Cash</span>
                                        <span className="font-orbitron font-bold text-lg text-neon-yellow">{match.cash}</span>
                                    </div>
                                </div>
                            </div>
                        </GlowingBorder>
                    </motion.div>
                );
            })}
        </div>
    );
}
