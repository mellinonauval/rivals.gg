"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { StatCard } from "@/components/ui/StatCard";
import { GlowingBorder } from "@/components/ui/GlowingBorder";

type ClassType = "LIGHT" | "MEDIUM" | "HEAVY" | null;

const CLASS_DATA = {
    LIGHT: {
        name: "LIGHT",
        description: "High mobility, low health. Excels at hit-and-run tactics.",
        stats: { kd: 1.45, winRate: 48.2, dmg: 4500, score: 2100 },
        color: "neon-yellow",
    },
    MEDIUM: {
        name: "MEDIUM",
        description: "Versatile support and consistent damage dealer.",
        stats: { kd: 1.15, winRate: 52.4, dmg: 6200, score: 4800 },
        color: "white",
    },
    HEAVY: {
        name: "HEAVY",
        description: "High health pool, destructive capabilities. Slow but tanky.",
        stats: { kd: 1.25, winRate: 51.1, dmg: 8500, score: 3200 },
        color: "neon-red",
    }
};

const CLASS_HEIGHTS: Record<string, string> = {
    LIGHT: "h-40 sm:h-56 md:h-[320px]",
    MEDIUM: "h-52 sm:h-64 md:h-[360px]",
    HEAVY: "h-56 sm:h-72 md:h-[400px]",
};
const CLASS_WIDTHS: Record<string, string> = {
    LIGHT: "w-24 sm:w-32 md:w-[180px]",
    MEDIUM: "w-28 sm:w-36 md:w-[200px]",
    HEAVY: "w-32 sm:w-40 md:w-[240px]",
};

export function HeroClient() {
    const [hoveredClass, setHoveredClass] = useState<ClassType>(null);
    const [selectedClass, setSelectedClass] = useState<ClassType>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const activeClass = hoveredClass ?? selectedClass;

    const handleMouseMove = (e: React.MouseEvent) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        setMousePos({ x, y });
    };

    const handleClassClick = (c: ClassType) => {
        setSelectedClass(prev => prev === c ? null : c);
    };

    return (
        <div
            className="relative w-full min-h-[calc(100svh-64px)] flex flex-col items-center justify-center overflow-hidden px-4"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredClass(null)}
        >
            {/* Dynamic Background Lighting */}
            <AnimatePresence>
                {activeClass === "LIGHT" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.15 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-neon-yellow blur-[150px] mix-blend-screen pointer-events-none" />
                )}
                {activeClass === "HEAVY" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.15 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-neon-red blur-[150px] mix-blend-screen pointer-events-none" />
                )}
                {activeClass === "MEDIUM" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.05 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white blur-[150px] mix-blend-screen pointer-events-none" />
                )}
            </AnimatePresence>

            {/* Background Grid */}
            <motion.div
                className="absolute inset-0 opacity-20 pointer-events-none hidden md:block"
                animate={{ x: mousePos.x * -2, y: mousePos.y * -2 }}
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                    backgroundSize: '100px 100px',
                    transform: 'perspective(1000px) rotateX(60deg) translateY(-100px) translateZ(-200px)'
                }}
            />

            {/* Title */}
            <div className="relative z-20 text-center mb-8 md:mb-12 px-4">
                <motion.h1
                    className="font-orbitron text-3xl sm:text-5xl md:text-7xl font-black uppercase tracking-tighter text-neon-yellow mb-4"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    Deploy to the Arena
                </motion.h1>
                <motion.p
                    className="font-rajdhani text-base sm:text-xl md:text-2xl text-white/70 max-w-2xl mx-auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    The ultimate stats and analytics command center for <span className="text-white font-bold">The Finals</span>.
                    <span className="hidden sm:inline"> Select a class below to review current meta data.</span>
                </motion.p>
            </div>

            {/* Class Silhouettes */}
            <div className="relative z-30 flex items-end justify-center gap-3 sm:gap-6 md:gap-12 w-full max-w-2xl">
                {(['LIGHT', 'MEDIUM', 'HEAVY'] as ClassType[]).map((c, index) => {
                    const isHovered = hoveredClass === c;
                    const isSelected = selectedClass === c;
                    const isOtherActive = activeClass !== null && activeClass !== c;



                    return (
                        <motion.div
                            key={c}
                            className={`relative ${CLASS_WIDTHS[c!]} cursor-pointer group flex flex-col justify-end`}
                            onMouseEnter={() => setHoveredClass(c)}
                            onClick={() => handleClassClick(c)}
                            animate={{
                                x: mousePos.x * (index === 1 ? 0.5 : 1),
                                y: mousePos.y * (index === 1 ? 0.5 : 1),
                                scale: (isHovered || isSelected) ? 1.05 : isOtherActive ? 0.95 : 1,
                                opacity: isOtherActive ? 0.3 : 1,
                                filter: isOtherActive ? "blur(4px) grayscale(100%)" : "blur(0px) grayscale(0%)"
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        >
                            {/* Silhouette */}
                            <GlowingBorder
                                color={c === 'HEAVY' ? 'red' : 'yellow'}
                                angles="tl-br"
                                className={`w-full ${CLASS_HEIGHTS[c!]}`}
                            >
                                <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                                    <div className="absolute w-full h-[200%] bg-gradient-to-b from-transparent via-white/5 to-transparent animate-scanline" />
                                    <span className="font-orbitron font-black text-2xl md:text-4xl text-white/10 transform -rotate-90 tracking-widest">{c}</span>
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: (isHovered || isSelected) ? 1 : 0 }}
                                        className={`absolute inset-0 bg-gradient-to-t ${c === 'LIGHT' ? 'from-neon-yellow/20' : c === 'HEAVY' ? 'from-neon-red/20' : 'from-white/10'} to-transparent`}
                                    />
                                </div>
                            </GlowingBorder>

                            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-center w-full">
                                <span className={`font-rajdhani font-bold text-sm sm:text-lg md:text-2xl tracking-widest uppercase transition-colors ${(isHovered || isSelected) ? (c === 'HEAVY' ? 'text-neon-red' : 'text-neon-yellow') : 'text-white/50'}`}>
                                    {c}
                                </span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Tap hint for mobile */}
            <motion.p
                className="relative z-20 mt-12 sm:mt-16 font-rajdhani text-white/30 text-xs uppercase tracking-widest sm:hidden"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
            >
                Tap a class to view stats
            </motion.p>

            {/* Floating Stat Panel */}
            <AnimatePresence>
                {activeClass && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: "spring", bounce: 0.3 }}
                        className="absolute bottom-4 sm:bottom-8 md:bottom-12 left-0 right-0 mx-4 md:mx-auto md:max-w-4xl z-40 pointer-events-none"
                    >
                        <div className="bg-deep-panel/90 border border-white/10 backdrop-blur-xl p-4 md:p-6 clip-angled shadow-2xl flex flex-col md:flex-row gap-4 md:gap-6 items-start md:items-center">
                            <div className="flex-1">
                                <h3 className="font-orbitron text-lg md:text-2xl font-bold uppercase tracking-wider mb-1">
                                    <span className={activeClass === 'HEAVY' ? 'text-neon-red' : 'text-neon-yellow'}>
                                        {activeClass}
                                    </span> OVERVIEW
                                </h3>
                                <p className="font-rajdhani text-white/70 text-sm md:text-base">
                                    {CLASS_DATA[activeClass].description}
                                </p>
                            </div>
                            <div className="grid grid-cols-4 gap-2 w-full md:w-auto">
                                <StatCard label="K/D" value={CLASS_DATA[activeClass].stats.kd} color={activeClass === 'HEAVY' ? 'red' : 'yellow'} />
                                <StatCard label="Win%" value={CLASS_DATA[activeClass].stats.winRate} suffix="%" color={activeClass === 'HEAVY' ? 'red' : 'yellow'} />
                                <StatCard label="Damage" value={CLASS_DATA[activeClass].stats.dmg} color={activeClass === 'HEAVY' ? 'red' : 'yellow'} />
                                <StatCard label="Obj" value={CLASS_DATA[activeClass].stats.score} color={activeClass === 'HEAVY' ? 'red' : 'yellow'} />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
