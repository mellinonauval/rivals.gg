"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, Users } from "lucide-react";
import { searchPlayers, type Player } from "@/lib/api/players";
import { PlayerCard } from "@/components/ui/PlayerCard";

export function PlayerSearchConsole() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<Player[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.trim().length >= 2) {
                setIsSearching(true);
                const data = await searchPlayers(query);
                setResults(data);
                setIsSearching(false);
            } else {
                setResults([]);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [query]);

    const showDropdown = isFocused && (query.trim().length >= 2 || results.length > 0);

    return (
        <section className="w-full py-20 relative overflow-visible z-30">
            {/* Section Background Glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-yellow/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-deep-black/0 via-deep-black/60 to-deep-black/0" />
            </div>

            <div className="container mx-auto px-4 relative">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-10"
                >
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="h-px flex-1 max-w-[80px] bg-gradient-to-r from-transparent to-neon-yellow/50" />
                        <Users className="w-5 h-5 text-neon-yellow" />
                        <span className="font-rajdhani font-bold text-neon-yellow uppercase tracking-[0.3em] text-sm">
                            Operator Lookup
                        </span>
                        <Users className="w-5 h-5 text-neon-yellow" />
                        <div className="h-px flex-1 max-w-[80px] bg-gradient-to-l from-transparent to-neon-yellow/50" />
                    </div>
                    <h2 className="font-orbitron font-black text-3xl md:text-4xl text-white tracking-wider uppercase">
                        Find Your <span className="text-neon-yellow">Operator</span>
                    </h2>
                    <p className="mt-2 font-rajdhani text-white/40 uppercase tracking-widest text-sm">
                        Search by name to view full analytics profile
                    </p>
                </motion.div>

                {/* Search Box */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="max-w-2xl mx-auto relative"
                    ref={containerRef}
                >
                    {/* Outer Glow Ring */}
                    <div
                        className={`absolute -inset-1 blur-lg transition-all duration-500 rounded-sm ${isFocused ? "bg-neon-yellow/25 opacity-100" : "bg-neon-yellow/10 opacity-0 group-hover:opacity-100"
                            }`}
                    />

                    {/* Input Bar */}
                    <div
                        className={`relative flex items-center gap-3 bg-deep-gray/80 border backdrop-blur-xl shadow-2xl transition-colors duration-300 ${isFocused ? "border-neon-yellow/60" : "border-white/10 hover:border-white/20"
                            }`}
                    >
                        {/* Left Icon */}
                        <div className="pl-5 shrink-0 text-neon-yellow">
                            {isSearching
                                ? <Loader2 className="w-5 h-5 animate-spin" />
                                : <Search className="w-5 h-5" />}
                        </div>

                        {/* Input Field */}
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            placeholder="Search player name… e.g. Shroud, Aceu, TenZ"
                            className="flex-1 bg-transparent py-5 pr-4 text-base font-rajdhani text-white uppercase tracking-widest placeholder:text-white/25 focus:outline-none"
                        />

                        {/* Right Status Indicators */}
                        <div className="pr-5 flex items-center gap-3 shrink-0">
                            <AnimatePresence>
                                {query.length > 0 && (
                                    <motion.button
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        onClick={() => { setQuery(""); setResults([]); inputRef.current?.focus(); }}
                                        className="text-white/30 hover:text-white/70 transition-colors text-sm font-rajdhani uppercase"
                                    >
                                        Clear
                                    </motion.button>
                                )}
                            </AnimatePresence>
                            <div
                                className={`w-2 h-2 rounded-full transition-colors duration-300 ${isFocused ? "bg-neon-yellow shadow-neon-yellow" : "bg-white/20"
                                    }`}
                            />
                        </div>
                    </div>

                    {/* Bottom Accent Line */}
                    <div
                        className={`absolute bottom-0 left-0 h-[1px] bg-neon-yellow transition-all duration-500 ${isFocused ? "w-full opacity-100" : "w-0 opacity-0"
                            }`}
                    />

                    {/* Results Dropdown */}
                    <AnimatePresence>
                        {showDropdown && (
                            <motion.div
                                initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
                                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                                exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
                                style={{ transformOrigin: "top" }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                                className="absolute top-full left-0 w-full mt-2 z-50 overflow-hidden border border-white/10 bg-deep-gray/95 backdrop-blur-3xl shadow-2xl"
                            >
                                {/* Scanline Effect */}
                                <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
                                    <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.6)_50%)] bg-[length:100%_4px]" />
                                </div>

                                {/* Header */}
                                <div className="relative z-10 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                                    <span className="font-rajdhani uppercase tracking-[0.2em] text-xs text-white/40">
                                        Target Acquisition
                                    </span>
                                    {results.length > 0 && (
                                        <span className="font-rajdhani text-xs uppercase tracking-widest text-neon-yellow">
                                            {results.length} Found
                                        </span>
                                    )}
                                </div>

                                {/* Results List */}
                                <div className="relative z-10 p-3 flex flex-col gap-2 max-h-[380px] overflow-y-auto">
                                    {results.length > 0 ? (
                                        results.map((player, idx) => (
                                            <motion.div
                                                key={player.id}
                                                initial={{ opacity: 0, x: -12 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: idx * 0.06 }}
                                            >
                                                <PlayerCard player={player} />
                                            </motion.div>
                                        ))
                                    ) : !isSearching && query.length >= 2 ? (
                                        <div className="py-10 text-center font-rajdhani text-white/40 uppercase tracking-widest text-sm">
                                            No operators found matching &quot;<span className="text-white/70">{query}</span>&quot;
                                        </div>
                                    ) : null}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Quick Access Suggestions */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="mt-6 flex items-center justify-center gap-2 flex-wrap"
                >
                    <span className="font-rajdhani text-white/30 uppercase text-xs tracking-widest mr-1">Quick:</span>
                    {["Shroud", "Aceu", "Tenz", "Faker"].map((name) => (
                        <button
                            key={name}
                            onClick={() => { setQuery(name); setIsFocused(true); inputRef.current?.focus(); }}
                            className="px-3 py-1 border border-white/10 text-white/40 hover:border-neon-yellow/50 hover:text-neon-yellow font-rajdhani uppercase text-xs tracking-widest transition-colors duration-200"
                        >
                            {name}
                        </button>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
