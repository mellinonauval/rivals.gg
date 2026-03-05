"use client";


import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const MOCK_PERFORMANCE_DATA = Array.from({ length: 14 }).map((_, i) => ({
    day: `Day ${i + 1}`,
    rating: Math.floor(Math.random() * 50) + 1500 + (i * 10),
}));

export function PerformanceChart({ color = "yellow" }: { color?: "yellow" | "red" }) {
    const themeColor = color === "red" ? "#ef4444" : "#facc15";

    return (
        <div className="w-full h-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={MOCK_PERFORMANCE_DATA}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={themeColor} stopOpacity={0.5} />
                            <stop offset="95%" stopColor={themeColor} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                        dataKey="day"
                        stroke="rgba(255,255,255,0.3)"
                        fontSize={12}
                        tickMargin={10}
                        tickFormatter={(val) => val.split(" ")[1]}
                    />
                    <YAxis
                        stroke="rgba(255,255,255,0.3)"
                        fontSize={12}
                        domain={['dataMin - 50', 'dataMax + 50']}
                        tickFormatter={(val) => Math.round(val).toString()}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 0 }}
                        itemStyle={{ color: themeColor, fontFamily: "var(--font-rajdhani)", fontWeight: "bold" }}
                        labelStyle={{ color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-rajdhani)", textTransform: "uppercase" }}
                    />
                    <Area
                        type="monotone"
                        dataKey="rating"
                        stroke={themeColor}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorRating)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
