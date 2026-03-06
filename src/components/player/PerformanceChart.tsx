"use client";

import { memo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Stable mock data — defined outside component so Math.random() never reruns on re-render
const MOCK_PERFORMANCE_DATA = [
    { day: "1", rating: 1510 }, { day: "2", rating: 1525 }, { day: "3", rating: 1518 },
    { day: "4", rating: 1540 }, { day: "5", rating: 1555 }, { day: "6", rating: 1548 },
    { day: "7", rating: 1570 }, { day: "8", rating: 1562 }, { day: "9", rating: 1590 },
    { day: "10", rating: 1585 }, { day: "11", rating: 1608 }, { day: "12", rating: 1620 },
    { day: "13", rating: 1615 }, { day: "14", rating: 1638 },
];

export const PerformanceChart = memo(function PerformanceChart({ color = "yellow" }: { color?: "yellow" | "red" }) {
    const themeColor = color === "red" ? "#ef4444" : "#FF6A00";
    const themeColorSecondary = color === "red" ? "#b91c1c" : "#FF9A2A";

    return (
        <div className="w-full h-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={MOCK_PERFORMANCE_DATA}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={themeColor} stopOpacity={0.55} />
                            <stop offset="95%" stopColor={themeColorSecondary} stopOpacity={0.05} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                        dataKey="day"
                        stroke="rgba(255,255,255,0.3)"
                        fontSize={12}
                        tickMargin={10}
                    />
                    <YAxis
                        stroke="rgba(255,255,255,0.3)"
                        fontSize={12}
                        domain={["dataMin - 50", "dataMax + 50"]}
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
});
