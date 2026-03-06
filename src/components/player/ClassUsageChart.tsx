"use client";

import { memo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const CLASS_COLORS = {
    LIGHT: "#facc15", // Neon Yellow
    MEDIUM: "#ffffff", // White
    HEAVY: "#ef4444", // Neon Red
};

const MOCK_CLASS_DATA = [
    { name: "LIGHT", value: 45 },
    { name: "MEDIUM", value: 30 },
    { name: "HEAVY", value: 25 },
];

export const ClassUsageChart = memo(function ClassUsageChart() {
    return (
        <div className="w-full h-full min-h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={MOCK_CLASS_DATA}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {MOCK_CLASS_DATA.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CLASS_COLORS[entry.name as keyof typeof CLASS_COLORS]} />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={(value: number | string | undefined) => [`${value ?? ''}%`, "Play Time"]}
                        contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0, fontFamily: "var(--font-rajdhani)" }}
                    />
                </PieChart>
            </ResponsiveContainer>

            {/* Legend overlay */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                <span className="font-rajdhani text-white/50 text-xs uppercase tracking-widest">Main</span>
                <span className="font-orbitron font-bold text-neon-yellow">LIGHT</span>
            </div>
        </div>
    );
});
