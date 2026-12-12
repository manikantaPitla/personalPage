"use client";

import * as React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";

interface SkillGroupData {
    title: string;
    skills: string[];
}

interface DashboardChartsProps {
    skillGroups: SkillGroupData[];
}

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)", "var(--chart-7)"];

const emptySubscribe = () => () => {};

export function DashboardCharts({ skillGroups }: DashboardChartsProps) {
    const mounted = React.useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );

    const chartData = skillGroups.map((g) => ({
        name: g.title,
        count: g.skills.length,
    }));

    const totalSkills = chartData.reduce((sum, item) => sum + item.count, 0);

    if (!mounted) {
        return (
            <div className="bg-surface border border-border-custom/80 rounded-xl shadow-xs h-72 flex items-center justify-center p-5 text-text-muted text-xs animate-pulse">
                <div className="flex items-center gap-2">
                    <Wrench size={15} className="text-accent animate-spin" />
                    <span>Loading skill analytics...</span>
                </div>
            </div>
        );
    }

    return (
        <CMSCard
            title={
                <span className="inline-flex items-center gap-2 flex-wrap">
                    <span>Skills Distribution</span>
                    <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-foreground/[0.05] border border-border-custom text-text-muted">
                        {totalSkills} across {chartData.length} {chartData.length === 1 ? "group" : "groups"}
                    </span>
                </span>
            }
            description="Technical stack breakdown by category."
            action={
                <Link
                    href="/cms/skills"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover transition-colors no-underline"
                >
                    <span>Manage Skills</span>
                    <ArrowRight size={13} />
                </Link>
            }
        >
            {chartData.length === 0 ? (
                <div className="h-56 flex flex-col items-center justify-center text-center gap-2 text-xs text-text-muted">
                    <p>No skill categories configured yet.</p>
                    <Link href="/cms/skills" className="text-accent font-semibold hover:underline no-underline">
                        Add skill categories
                    </Link>
                </div>
            ) : (
                <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 16 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-custom)" />
                            <XAxis
                                dataKey="name"
                                stroke="var(--color-text-muted)"
                                fontSize={11}
                                tickLine={false}
                                axisLine={{ stroke: "var(--color-border-custom)" }}
                                interval={0}
                                angle={-12}
                                textAnchor="end"
                            />
                            <YAxis stroke="var(--color-text-muted)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                            <Tooltip
                                cursor={{ fill: "var(--color-border-custom)", opacity: 0.3 }}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const item = payload[0].payload as { name: string; count: number };
                                        return (
                                            <div className="bg-surface border border-border-custom rounded-lg px-3 py-2 shadow-md text-xs">
                                                <p className="font-semibold text-foreground">{item.name}</p>
                                                <p className="text-accent font-mono mt-0.5">
                                                    {item.count} skill{item.count === 1 ? "" : "s"}
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={44}>
                                {chartData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </CMSCard>
    );
}
