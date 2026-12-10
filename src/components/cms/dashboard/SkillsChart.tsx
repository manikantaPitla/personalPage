"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import CMSCard from "@/components/cms/CMSCard";
import { buttonStyles } from "@/components/cms/ui/Button";
import type { SkillGroup } from "@/types/portfolio";

interface SkillsChartProps {
  groups: SkillGroup[];
}

interface ChartDatum {
  name: string;
  count: number;
}

/** Single-hue bars: the biggest category gets the full accent, the rest step back. */
const barFill = (count: number, max: number): string =>
  count === max
    ? "var(--color-accent)"
    : "color-mix(in srgb, var(--color-accent) 45%, transparent)";

export default function SkillsChart({ groups }: SkillsChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const data: ChartDatum[] = groups.map((group) => ({
    name: group.title,
    count: group.skills.length,
  }));
  const max = Math.max(0, ...data.map((datum) => datum.count));

  return (
    <CMSCard
      title="Skills by category"
      description="How your stack is spread across groups."
      action={
        <Link href="/cms/skills" className={buttonStyles("secondary", "sm")}>
          Manage skills
        </Link>
      }
    >
      <div className="h-56 w-full">
        {mounted && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <XAxis
                dataKey="name"
                stroke="var(--color-text-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "var(--color-border-custom)" }}
                interval={0}
              />
              <YAxis
                stroke="var(--color-text-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "var(--color-accent-soft)" }}
                content={({ active, payload }) => {
                  const datum: ChartDatum | undefined = active ? payload?.[0]?.payload : undefined;
                  if (!datum) return null;
                  return (
                    <div className="rounded-lg border border-border-custom bg-surface px-3 py-2 text-xs shadow-[var(--shadow-soft)]">
                      <p className="font-medium text-foreground">{datum.name}</p>
                      <p className="text-text-muted">
                        {datum.count} skill{datum.count === 1 ? "" : "s"}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={44}>
                {data.map((datum) => (
                  <Cell key={datum.name} fill={barFill(datum.count, max)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-[13px] text-text-muted">
            {data.length === 0 ? "No skill groups yet." : "Loading chart…"}
          </div>
        )}
      </div>
    </CMSCard>
  );
}
