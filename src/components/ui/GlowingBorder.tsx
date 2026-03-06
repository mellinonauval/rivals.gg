"use client";


import { cn } from "@/lib/utils";

interface GlowingBorderProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    color?: "yellow" | "red" | "white";
    angles?: "all" | "tl-br" | "tr-bl" | "tr" | "bl" | "none";
}

export function GlowingBorder({
    children,
    className,
    color = "yellow",
    angles = "all",
    ...props
}: GlowingBorderProps) {
    const isYellow = color === "yellow";
    const isRed = color === "red";


    const glowBorderColor = isYellow ? "border-neon-yellow/30" : isRed ? "border-neon-red/30" : "border-white/30";
    const hoverGlowBorderColor = isYellow ? "group-hover:border-neon-yellow/80" : isRed ? "group-hover:border-neon-red/80" : "group-hover:border-white/80";

    let clipClass = "";
    if (angles === "all") clipClass = "clip-angled";
    else if (angles === "tl-br") clipClass = "clip-angled-tl clip-angled-br";
    else if (angles === "tr-bl") clipClass = "clip-angled-tr clip-angled-bl";
    else if (angles === "tr") clipClass = "clip-angled-tr";
    else if (angles === "bl") clipClass = "clip-angled-bl";

    return (
        <div
            className={cn(
                "relative group",
                className
            )}
            {...props}
        >
            <div className={cn(
                "absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-400 blur-md mix-blend-screen",
                isYellow ? "bg-neon-yellow/50" : isRed ? "bg-neon-red/40" : "bg-white/30",
            )} style={{ willChange: "opacity" }} />
            <div className={cn(
                "relative h-full w-full bg-deep-panel/80 border overflow-hidden transition-all duration-300",
                glowBorderColor,
                hoverGlowBorderColor,
                clipClass,
                isYellow ? "group-hover:shadow-neon-orange" : isRed ? "group-hover:shadow-neon-red" : ""
            )}>
                {/* Animated Inner Sweep */}
                <div className="absolute inset-0 transform -translate-x-[150%] skew-x-[-15deg] group-hover:translate-x-[150%] transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/5 to-transparent z-0" />

                <div className="relative z-10 h-full">
                    {children}
                </div>
            </div>
        </div>
    );
}
