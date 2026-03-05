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
            "relative bg-deep-panel/80 border p-3 flex flex-col justify-center backdrop-blur-md clip-angled-tl",
            color === "yellow" ? "border-neon-yellow/30" : "border-neon-red/30"
        )}>
            <div className="absolute top-0 left-0 w-8 h-[1px] bg-gradient-to-r from-white/50 to-transparent" />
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
