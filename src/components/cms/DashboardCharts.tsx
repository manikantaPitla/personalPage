"use client";

import * as React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";

interface SkillGroupData {
  title: string;
  skills: string[];
}

interface DashboardChartsProps {
  skillGroups: SkillGroupData[];
  projectsCount: number;
  experienceCount: number;
  educationCount: number;
}

export function DashboardCharts({
  skillGroups,
  projectsCount,
  experienceCount,
  educationCount,
}: DashboardChartsProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-64 flex items-center justify-center bg-surface border border-border-custom rounded-xl p-5 text-text-muted text-xs animate-pulse">
        <div className="flex items-center gap-2">
          <Wrench size={16} className="text-accent animate-spin" />
          <span>Loading skill analytics...</span>
        </div>
      </div>
    );
  }

  const chartData = skillGroups.map((g) => ({
    name: g.title,
    count: g.skills.length,
  }));

  const COLORS = [
    "var(--color-accent)",
    "#3b82f6",
    "#10b981",
    "#8b5cf6",
    "#f59e0b",
    "#ec4899",
    "#06b6d4",
  ];

  return (
    <div className="bg-surface border border-border-custom rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-foreground">Skills by Category</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Distribution of technical skills across categories.
          </p>
        </div>
        <Link
          href="/cms/skills"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover transition-colors self-start sm:self-auto no-underline"
        >
          <span>Manage Skills</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className="h-60 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <XAxis
              dataKey="name"
              stroke="var(--color-text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "var(--color-border-custom)" }}
              interval={0}
              angle={-15}
              textAnchor="end"
            />
            <YAxis
              stroke="var(--color-text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "var(--color-border-custom)" }}
              allowDecimals={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-surface border border-border-custom rounded-lg px-3 py-2 shadow-xl text-xs">
                      <p className="font-semibold text-foreground">{data.name}</p>
                      <p className="text-accent font-mono mt-0.5">
                        {data.count} skill{data.count === 1 ? "" : "s"}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
