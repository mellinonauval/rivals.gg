"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { StatCard } from "@/components/ui/StatCard";

type ClassType = "LIGHT" | "MEDIUM" | "HEAVY" | null;

const CLASS_DATA = {
    LIGHT: {
        name: "LIGHT",
        description: "High mobility, low health. Excels at hit-and-run tactics.",
        stats: { kd: 1.45, winRate: 48.2, dmg: 4500, score: 2100 },
        position: "object-left",
        shadowColor: "rgba(255, 255, 0, 0.6)",
    },
    MEDIUM: {
        name: "MEDIUM",
        description: "Versatile support and consistent damage dealer.",
        stats: { kd: 1.15, winRate: 52.4, dmg: 6200, score: 4800 },
        position: "object-center",
        shadowColor: "rgba(255, 255, 255, 0.6)",
    },
    HEAVY: {
        name: "HEAVY",
        description: "High health pool, destructive capabilities. Slow but tanky.",
        stats: { kd: 1.25, winRate: 51.1, dmg: 8500, score: 3200 },
        position: "object-right",
        shadowColor: "rgba(255, 50, 50, 0.7)",
    },
};

const CLASS_HEIGHTS: Record<string, string> = {
    LIGHT: "h-[350px] sm:h-[450px] md:h-[550px]",
    MEDIUM: "h-[400px] sm:h-[520px] md:h-[620px]",
    HEAVY: "h-[380px] sm:h-[480px] md:h-[580px]",
};

const CLASS_WIDTHS: Record<string, string> = {
    LIGHT: "w-[120px] sm:w-[180px] md:w-[250px]",
    MEDIUM: "w-[150px] sm:w-[220px] md:w-[300px]",
    HEAVY: "w-[140px] sm:w-[200px] md:w-[280px]",
};

// Reduced to 8 particles with stable positions (no Math.random on render)
const PARTICLE_DATA = [
    { id: 0, size: 3, x: 8, y: 15, duration: 18, delay: 0 },
    { id: 1, size: 2, x: 22, y: 70, duration: 24, delay: 2 },
    { id: 2, size: 4, x: 38, y: 40, duration: 20, delay: 1 },
    { id: 3, size: 2, x: 55, y: 85, duration: 22, delay: 3 },
    { id: 4, size: 3, x: 68, y: 25, duration: 16, delay: 4 },
    { id: 5, size: 2, x: 78, y: 60, duration: 26, delay: 1.5 },
    { id: 6, size: 4, x: 88, y: 35, duration: 19, delay: 2.5 },
    { id: 7, size: 2, x: 92, y: 78, duration: 23, delay: 0.5 },
];

export function HeroClient() {
    const [hoveredClass, setHoveredClass] = useState<ClassType>(null);
    const [selectedClass, setSelectedClass] = useState<ClassType>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    // Throttle mousemove via requestAnimationFrame to prevent hundreds of re-renders/sec
    const rafRef = useRef<number | null>(null);
    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (rafRef.current !== null) return;
        rafRef.current = requestAnimationFrame(() => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            setMousePos({ x, y });
            rafRef.current = null;
        });
    }, []);

    const activeClass = hoveredClass ?? selectedClass;

    const handleClassClick = (c: ClassType) => {
        setSelectedClass(prev => prev === c ? null : c);
    };

    return (
        <div
            className="relative w-full min-h-[calc(100svh-64px)] flex flex-col items-center justify-center overflow-hidden px-4"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredClass(null)}
        >
            {/* Background Particles — CSS-driven animations, no JS per frame */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                {PARTICLE_DATA.map((p) => (
                    <div
                        key={p.id}
                        className="absolute rounded-full bg-white/20 animate-float-particle"
                        style={{
                            width: p.size,
                            height: p.size,
                            left: `${p.x}%`,
                            top: `${p.y}%`,
                            animationDuration: `${p.duration}s`,
                            animationDelay: `${p.delay}s`,
                        }}
                    />
                ))}
            </div>

            {/* Dynamic Background Lighting — reduced blur for GPU perf */}
            <AnimatePresence>
                {activeClass === "LIGHT" && (
                    <motion.div
                        key="light-glow"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.2 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 bg-neon-yellow blur-[100px] mix-blend-screen pointer-events-none z-0"
                        style={{ willChange: "opacity" }}
                    />
                )}
                {activeClass === "HEAVY" && (
                    <motion.div
                        key="heavy-glow"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.2 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 bg-neon-red blur-[100px] mix-blend-screen pointer-events-none z-0"
                        style={{ willChange: "opacity" }}
                    />
                )}
                {activeClass === "MEDIUM" && (
                    <motion.div
                        key="medium-glow"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.12 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 bg-white blur-[100px] mix-blend-screen pointer-events-none z-0"
                        style={{ willChange: "opacity" }}
                    />
                )}
            </AnimatePresence>

            {/* Background Grid */}
            <motion.div
                className="absolute inset-0 opacity-20 pointer-events-none hidden md:block z-0"
                animate={{ x: mousePos.x * -3, y: mousePos.y * -3 }}
                style={{
                    backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                    backgroundSize: "80px 80px",
                    transform: "perspective(1000px) rotateX(60deg) translateY(-100px) translateZ(-250px)",
                    willChange: "transform",
                }}
            />

            {/* Title */}
            <div className="relative z-20 text-center mb-0 md:mb-4 px-4 mt-8">
                <motion.h1
                    className="font-orbitron text-3xl sm:text-5xl md:text-7xl font-black uppercase tracking-tighter text-neon-yellow mb-2"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: activeClass ? 0.3 : 1, y: 0, scale: activeClass ? 0.95 : 1 }}
                    transition={{ duration: 0.5 }}
                >
                    Deploy to the Arena
                </motion.h1>
                <motion.p
                    className="font-rajdhani text-sm sm:text-lg md:text-xl text-white/70 max-w-2xl mx-auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: activeClass ? 0 : 1 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                >
                    Select a class to review current meta data.
                </motion.p>
            </div>

            {/* Cinematic Character Select */}
            <div className="relative z-30 flex items-end justify-center w-full max-w-5xl flex-1 pb-16 md:pb-24 pt-8">
                {(["LIGHT", "MEDIUM", "HEAVY"] as ClassType[]).map((c, index) => {
                    const isHovered = hoveredClass === c;
                    const isSelected = selectedClass === c;
                    const isOtherActive = activeClass !== null && activeClass !== c;
                    const charData = CLASS_DATA[c!];
                    const isActive = isHovered || isSelected;

                    const labelColor = c === "HEAVY"
                        ? "text-neon-red drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]"
                        : c === "LIGHT"
                            ? "text-neon-yellow drop-shadow-[0_0_10px_rgba(255,255,0,0.8)]"
                            : "text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]";

                    const silhouetteFilter = `brightness(0) contrast(1.5) drop-shadow(0 0 8px rgba(255,255,255,0.3))`;
                    const revealFilter = `brightness(1.1) contrast(1.1) drop-shadow(0 0 25px ${charData.shadowColor})`;

                    return (
                        <motion.div
                            key={c}
                            className={[
                                "relative cursor-pointer group flex flex-col items-center justify-end",
                                "transition-colors duration-500 ease-out z-10 hover:z-20",
                                CLASS_WIDTHS[c!],
                                c === "MEDIUM" ? "mx-[-10px] md:mx-[-20px]" : "",
                            ].join(" ")}
                            onMouseEnter={() => setHoveredClass(c)}
                            onClick={() => handleClassClick(c)}
                            initial={{ y: 20, opacity: 0 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            animate={{
                                x: mousePos.x * (index === 1 ? 0.8 : index === 0 ? 1.5 : 1.2),
                                scale: isActive ? 1.1 : isOtherActive ? 0.9 : 1,
                                opacity: isOtherActive ? 0.4 : 1,
                            }}
                            transition={{
                                scale: { type: "spring", stiffness: 300, damping: 25 },
                                opacity: { duration: 0.4 },
                            }}
                            style={{ willChange: "transform" }}
                        >
                            {/* Floating Idle Motion Wrapper */}
                            <motion.div
                                className={`relative w-full ${CLASS_HEIGHTS[c!]}`}
                                animate={{ y: [0, -10, 0] }}
                                transition={{
                                    duration: 4 + index,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                style={{ willChange: "transform" }}
                            >
                                {/* Light Sweep Effect on Hover */}
                                <AnimatePresence>
                                    {isActive && (
                                        <motion.div
                                            key="sweep"
                                            initial={{ top: "100%", opacity: 0 }}
                                            animate={{ top: "-20%", opacity: 0.4 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                            className="absolute left-0 right-0 h-32 bg-gradient-to-t from-transparent via-white to-transparent mix-blend-overlay z-20 pointer-events-none transform rotate-12"
                                        />
                                    )}
                                </AnimatePresence>

                                {/* Character Image — next/image for WebP + LCP optimization */}
                                <motion.div
                                    className="w-full h-full"
                                    animate={{
                                        filter: isActive ? revealFilter : silhouetteFilter,
                                        opacity: isActive ? 1 : 0.85,
                                    }}
                                    transition={{ duration: 0.5, ease: "easeOut" }}
                                    style={{ willChange: "filter, opacity" }}
                                >
                                    <Image
                                        src={"/images/tf" + (index + 1) + ".png"}
                                        alt={c + " Class"}
                                        fill
                                        className="object-cover pointer-events-none select-none"
                                        priority
                                        sizes="(max-width: 640px) 140px, (max-width: 768px) 220px, 300px"
                                    />
                                </motion.div>
                            </motion.div>

                            {/* Class Label */}
                            <motion.div
                                className="absolute -bottom-10 md:-bottom-12 flex flex-col items-center"
                                animate={{
                                    opacity: isActive ? 1 : 0.4,
                                    y: isActive ? 0 : -6,
                                }}
                                transition={{ duration: 0.3 }}
                            >
                                <span className={[
                                    "font-rajdhani font-black text-xl sm:text-2xl md:text-4xl tracking-[0.3em] uppercase transition-colors duration-500",
                                    isActive ? labelColor : "text-white/40",
                                ].join(" ")}>
                                    {c}
                                </span>
                            </motion.div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Floating Stat Panel */}
            <AnimatePresence>
                {activeClass && (
                    <motion.div
                        key="stat-panel"
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute bottom-6 sm:bottom-10 md:bottom-16 left-0 right-0 mx-4 md:mx-auto md:max-w-4xl z-50 pointer-events-none"
                    >
                        <div className="bg-deep-panel/95 border border-white/10 backdrop-blur-xl p-5 md:p-8 clip-angled shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col md:flex-row gap-6 md:gap-8 items-start md:items-center relative overflow-hidden">
                            {/* Static scanline */}
                            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px] opacity-20 pointer-events-none" />

                            <div className="flex-1 relative z-10">
                                <h3 className="font-orbitron text-xl md:text-3xl font-black uppercase tracking-widest mb-2 flex items-center gap-3">
                                    <span className={activeClass === "HEAVY" ? "text-neon-red" : activeClass === "LIGHT" ? "text-neon-yellow" : "text-white"}>
                                        {activeClass}
                                    </span>
                                    <span className="text-white/50 text-base md:text-xl font-medium tracking-wide">OVERVIEW</span>
                                </h3>
                                <p className="font-rajdhani text-white/80 text-sm md:text-base leading-relaxed max-w-md">
                                    {CLASS_DATA[activeClass].description}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full md:w-auto relative z-10">
                                <StatCard label="K/D RATIO" value={CLASS_DATA[activeClass].stats.kd} color={activeClass === "HEAVY" ? "red" : "yellow"} />
                                <StatCard label="WIN RATE" value={CLASS_DATA[activeClass].stats.winRate} suffix="%" color={activeClass === "HEAVY" ? "red" : "yellow"} />
                                <StatCard label="AVG DMG" value={CLASS_DATA[activeClass].stats.dmg} color={activeClass === "HEAVY" ? "red" : "yellow"} />
                                <StatCard label="OBJ SCORE" value={CLASS_DATA[activeClass].stats.score} color={activeClass === "HEAVY" ? "red" : "yellow"} />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
