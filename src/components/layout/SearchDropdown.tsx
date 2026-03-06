"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, X } from "lucide-react";
import { searchPlayers, type Player } from "@/lib/api/players";
import { PlayerCard } from "@/components/ui/PlayerCard";

interface SearchDropdownProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SearchDropdown({ isOpen, onClose }: SearchDropdownProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<Player[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [mounted, setMounted] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Only render portal on client (SSR guard)
    useEffect(() => { setMounted(true); }, []);

    // Auto-focus input when dropdown opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 80);
        } else {
            setQuery("");
            setResults([]);
        }
    }, [isOpen]);

    // Debounced search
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
        }, 350);
        return () => clearTimeout(timer);
    }, [query]);

    // Close on Escape
    useEffect(() => {
        const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", fn);
        return () => document.removeEventListener("keydown", fn);
    }, [onClose]);

    const showResults = query.trim().length >= 2 || results.length > 0;

    if (!mounted) return null;

    // Render via portal to document.body so it escapes ALL stacking contexts
    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 top-16 bg-black/70 backdrop-blur-sm"
                        style={{ zIndex: 9998 }}
                        onClick={onClose}
                    />

                    {/* Dropdown panel — rendered at body level, above everything */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="fixed left-0 w-full border-b border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.9)]"
                        style={{
                            top: 64,
                            zIndex: 9999,
                            backgroundColor: "#0a0a0aFA",
                        }}
                    >
                        {/* Top accent line */}
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-neon-yellow/60 to-transparent" />

                        <div className="container mx-auto px-4 py-5">
                            {/* Search Input */}
                            <div className="relative flex items-center gap-3 bg-white/5 border border-white/10 focus-within:border-neon-yellow/60 transition-colors duration-200 max-w-3xl mx-auto">
                                {/* Left icon */}
                                <div className="pl-4 shrink-0 text-neon-yellow">
                                    {isSearching
                                        ? <Loader2 className="w-5 h-5 animate-spin" />
                                        : <Search className="w-5 h-5" />
                                    }
                                </div>

                                {/* Input */}
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search player name… e.g. Shroud, Aceu, TenZ"
                                    className="flex-1 bg-transparent py-4 pr-4 text-base font-rajdhani text-white uppercase tracking-widest placeholder:text-white/25 focus:outline-none"
                                />

                                {/* Right: clear + close */}
                                <div className="pr-3 flex items-center gap-2 shrink-0">
                                    <AnimatePresence>
                                        {query.length > 0 && (
                                            <motion.button
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.8 }}
                                                onClick={() => { setQuery(""); setResults([]); inputRef.current?.focus(); }}
                                                className="text-white/30 hover:text-white/70 font-rajdhani uppercase text-xs tracking-widest transition-colors"
                                            >
                                                Clear
                                            </motion.button>
                                        )}
                                    </AnimatePresence>
                                    <button
                                        onClick={onClose}
                                        className="p-1 text-white/30 hover:text-white transition-colors"
                                        aria-label="Close search"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Bottom focus accent */}
                                <div className="absolute bottom-0 left-0 h-[1px] bg-neon-yellow w-full scale-x-0 focus-within:scale-x-100 transition-transform duration-300 origin-left" />
                            </div>

                            {/* Quick suggestions */}
                            <div className="flex items-center justify-center gap-2 flex-wrap mt-3 max-w-3xl mx-auto">
                                <span className="font-rajdhani text-white/30 uppercase text-xs tracking-widest">Quick:</span>
                                {["Shroud", "Aceu", "Tenz", "Faker"].map((name) => (
                                    <button
                                        key={name}
                                        onClick={() => setQuery(name)}
                                        className="px-3 py-1 border border-white/10 text-white/40 hover:border-neon-yellow/50 hover:text-neon-yellow font-rajdhani uppercase text-xs tracking-widest transition-colors duration-150"
                                    >
                                        {name}
                                    </button>
                                ))}
                            </div>

                            {/* Results */}
                            <AnimatePresence>
                                {showResults && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.2, ease: "easeOut" }}
                                        className="overflow-hidden max-w-3xl mx-auto mt-4"
                                    >
                                        <div className="flex items-center justify-between mb-2 px-1">
                                            <span className="font-rajdhani uppercase tracking-[0.2em] text-xs text-white/40">
                                                {isSearching ? "Scanning…" : "Target Acquisition"}
                                            </span>
                                            {results.length > 0 && !isSearching && (
                                                <span className="font-rajdhani text-xs uppercase tracking-widest text-neon-yellow">
                                                    {results.length} Found
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
                                            {results.length > 0 ? (
                                                results.map((player, idx) => (
                                                    <motion.div
                                                        key={player.id}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: idx * 0.04 }}
                                                        onClick={onClose}
                                                    >
                                                        <PlayerCard player={player} />
                                                    </motion.div>
                                                ))
                                            ) : !isSearching && query.length >= 2 ? (
                                                <div className="py-8 text-center font-rajdhani text-white/40 uppercase tracking-widest text-sm">
                                                    No operators found matching &quot;<span className="text-white/70">{query}</span>&quot;
                                                </div>
                                            ) : null}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Bottom accent */}
                        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
}
