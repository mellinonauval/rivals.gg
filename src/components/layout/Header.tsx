"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Trophy, BarChart2, Crosshair, Package, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SearchDropdown } from "@/components/layout/SearchDropdown";

const NAV_LINKS = [
    { name: "Home", href: "/", icon: Search },
    { name: "Leaderboards", href: "/leaderboards", icon: Trophy },
    { name: "Classes", href: "/meta/classes", icon: BarChart2 },
    { name: "Weapons", href: "/meta/weapons", icon: Crosshair },
    { name: "Gadgets", href: "/meta/gadgets", icon: Package },
];

export function Header() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const closeAll = () => {
        setMobileOpen(false);
        setSearchOpen(false);
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-deep-black/60 backdrop-blur-md">
            {/* Top accent line */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-neon-yellow/50 to-transparent" />

            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* LOGO */}
                <Link href="/" className="flex items-center gap-2 group shrink-0" onClick={closeAll}>
                    <div className="h-8 w-8 bg-neon-yellow flex items-center justify-center transform skew-x-[-15deg] group-hover:shadow-neon-yellow transition-shadow duration-300">
                        <span className="font-orbitron font-bold text-black transform skew-x-[15deg] text-xl">R</span>
                    </div>
                    <span className="font-orbitron font-bold text-xl tracking-wider text-white">
                        RIVALS<span className="text-neon-yellow">.GG</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-1">
                    {NAV_LINKS.map((link) => {
                        const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setSearchOpen(false)}
                                className={cn(
                                    "relative px-4 py-2 font-rajdhani font-semibold text-sm uppercase tracking-wider flex items-center gap-2 transition-colors overflow-hidden group clip-angled",
                                    isActive
                                        ? "text-black bg-neon-yellow"
                                        : "text-white/70 hover:text-white hover:bg-white/5"
                                )}
                            >
                                <Icon className={cn("w-4 h-4", isActive ? "text-black" : "text-neon-yellow")} />
                                {link.name}
                                {!isActive && (
                                    <span className="absolute inset-0 w-full h-full bg-neon-yellow opacity-0 group-hover:opacity-10 transition-opacity" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Right Side */}
                <div className="flex items-center gap-3">
                    {/* Live Status — desktop only */}
                    <div className="hidden md:flex items-center">
                        <div className="w-2 h-2 rounded-full bg-neon-red animate-pulse-glow" />
                        <span className="ml-2 font-rajdhani font-medium text-xs text-white/50 uppercase tracking-widest">
                            Live S3
                        </span>
                    </div>

                    {/* Search toggle button */}
                    <button
                        onClick={() => { setSearchOpen(prev => !prev); setMobileOpen(false); }}
                        aria-label="Toggle search"
                        className={cn(
                            "flex items-center gap-2 px-3 py-2 clip-angled font-rajdhani font-semibold text-sm uppercase tracking-wider transition-all duration-200",
                            searchOpen
                                ? "bg-neon-yellow text-black"
                                : "border border-white/15 text-white/70 hover:border-neon-yellow/50 hover:text-neon-yellow hover:bg-neon-yellow/5"
                        )}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            {searchOpen ? (
                                <motion.span
                                    key="close"
                                    initial={{ rotate: -45, opacity: 0 }}
                                    animate={{ rotate: 0, opacity: 1 }}
                                    exit={{ rotate: 45, opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <X className="w-4 h-4" />
                                </motion.span>
                            ) : (
                                <motion.span
                                    key="search"
                                    initial={{ rotate: 45, opacity: 0 }}
                                    animate={{ rotate: 0, opacity: 1 }}
                                    exit={{ rotate: -45, opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <Search className="w-4 h-4" />
                                </motion.span>
                            )}
                        </AnimatePresence>
                        <span className="hidden sm:inline">{searchOpen ? "Close" : "Search"}</span>
                    </button>

                    {/* Mobile Hamburger */}
                    <button
                        className="md:hidden p-2 text-white/70 hover:text-white transition-colors"
                        onClick={() => { setMobileOpen(!mobileOpen); setSearchOpen(false); }}
                        aria-label="Toggle mobile menu"
                    >
                        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Search Dropdown */}
            <SearchDropdown isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

            {/* Mobile Dropdown Menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden overflow-hidden border-t border-white/5 bg-deep-black/95 backdrop-blur-xl"
                    >
                        <nav className="flex flex-col px-4 py-3 gap-1">
                            {NAV_LINKS.map((link) => {
                                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        onClick={closeAll}
                                        className={cn(
                                            "flex items-center gap-3 px-4 py-3 font-rajdhani font-semibold text-sm uppercase tracking-wider transition-colors",
                                            isActive
                                                ? "text-black bg-neon-yellow"
                                                : "text-white/70 hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <Icon className={cn("w-5 h-5", isActive ? "text-black" : "text-neon-yellow")} />
                                        {link.name}
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className="px-8 py-3 border-t border-white/5 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-neon-red animate-pulse-glow" />
                            <span className="font-rajdhani text-xs text-white/40 uppercase tracking-widest">Live S3 Connection</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
