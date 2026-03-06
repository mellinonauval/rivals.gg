"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface AnimatedNumberProps {
    value: number;
    suffix?: string;
    duration?: number;
}

export function AnimatedNumber({ value, suffix = "", duration = 1.5 }: AnimatedNumberProps) {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let startTimestamp: number;
        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);

            // easeOutExpo
            const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setDisplayValue(value * easeProgress);

            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }, [value, duration]);

    // Format numbers nicely
    const formatted = displayValue % 1 === 0
        ? Math.floor(displayValue)
        : displayValue.toFixed(2);

    return (
        <span className="font-orbitron font-bold tracking-wider">
            {formatted}
            {suffix}
        </span>
    );
}

export function StatCard({
    label,
    value,
    suffix = "",
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    trend: _trend = "up",
    color = "yellow"
}: {
    label: string;
    value: number;
    suffix?: string;
    trend?: "up" | "down" | "neutral";
    color?: "yellow" | "red";
}) {
    return (
        <div className={cn(
            "relative bg-deep-panel/80 border p-3 flex flex-col justify-center clip-angled-tl overflow-hidden group",
            color === "yellow" ? "border-neon-yellow/30 hover:border-neon-yellow/60" : "border-neon-red/30 hover:border-neon-red/60",
            "transition-all duration-300"
        )}>
            {/* Top-left corner accent */}
            <div className={cn(
                "absolute top-0 left-0 h-[2px] w-12",
                color === "yellow" ? "bg-orange-primary" : "bg-gradient-to-r from-neon-red to-red-400"
            )} />
            {/* Subtle left glow bar */}
            <div className={cn(
                "absolute left-0 top-0 h-full w-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                color === "yellow" ? "bg-orange-primary" : "bg-gradient-to-b from-neon-red/80 to-transparent"
            )} />
            <span className="text-white/50 font-rajdhani uppercase text-xs tracking-widest mb-1">{label}</span>
            <div className={cn(
                "text-xl",
                color === "yellow" ? "text-neon-yellow" : "text-neon-red"
            )}>
                <AnimatedNumber value={value} suffix={suffix} />
            </div>
        </div>
    );
}
