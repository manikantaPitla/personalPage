"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Check, ChevronRight, Circle } from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import CMSCard from "@/components/cms/CMSCard";
import type { ContentCheck } from "@/components/cms/content-checks";

interface ContentHealthProps {
    checks: ContentCheck[];
}

const RING_SIZE = 46;
const STROKE_WIDTH = 3.5;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ContentHealth({ checks }: ContentHealthProps) {
    const passed = checks.filter((check) => check.passed).length;
    const complete = checks.length > 0 && passed === checks.length;
    const percent = checks.length > 0 ? Math.round((passed / checks.length) * 100) : 0;

    const countRef = useRef<HTMLSpanElement>(null);
    const progress = useMotionValue(0);
    const strokeDashoffset = useTransform(progress, (value) => CIRCUMFERENCE * (1 - value / 100));

    useEffect(() => {
        const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reduced) {
            progress.set(percent);
            if (countRef.current) countRef.current.textContent = `${percent}%`;
            return;
        }

        const controls = animate(progress, percent, {
            duration: 0.9,
            delay: 0.15,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
                if (countRef.current) {
                    countRef.current.textContent = `${Math.round(latest)}%`;
                }
            },
        });

        return () => controls.stop();
    }, [percent, progress]);

    return (
        <CMSCard
            title="Content health"
            description="What's left before the site is fully set up."
            action={
                <div className="flex items-center gap-2.5">
                    <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${
                            complete ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-accent-soft text-accent"
                        }`}
                    >
                        {passed} of {checks.length} done
                    </span>
                    <div
                        className="relative flex items-center justify-center shrink-0"
                        style={{ width: RING_SIZE, height: RING_SIZE }}
                        role="progressbar"
                        aria-label="Content completeness"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                    >
                        <svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="-rotate-90" aria-hidden>
                            <circle
                                cx={RING_SIZE / 2}
                                cy={RING_SIZE / 2}
                                r={RADIUS}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={STROKE_WIDTH}
                                className="text-foreground/10"
                            />
                            <motion.circle
                                cx={RING_SIZE / 2}
                                cy={RING_SIZE / 2}
                                r={RADIUS}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={STROKE_WIDTH}
                                strokeLinecap="round"
                                strokeDasharray={CIRCUMFERENCE}
                                style={{ strokeDashoffset }}
                                className={complete ? "text-emerald-500" : "text-accent"}
                            />
                        </svg>
                        <span
                            ref={countRef}
                            className={`absolute font-mono text-[10px] font-bold tracking-tight tabular-nums ${
                                complete ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
                            }`}
                        >
                            0%
                        </span>
                    </div>
                </div>
            }
            noPadding
        >
            <ul className="divide-y divide-border-custom/70">
                {checks.map((check) => (
                    <li key={check.id}>
                        <Link href={check.href} className="group flex items-center gap-3 px-5 py-3 no-underline transition-colors hover:bg-foreground/[0.03]">
                            <span
                                className={
                                    check.passed
                                        ? "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                        : "flex h-5 w-5 flex-shrink-0 items-center justify-center text-text-muted/60"
                                }
                            >
                                {check.passed ? <Check size={12} strokeWidth={3} /> : <Circle size={14} />}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-medium text-foreground">{check.label}</span>
                                {!check.passed && <span className="block text-xs text-text-muted">{check.hint}</span>}
                            </span>
                            <ChevronRight size={14} className="flex-shrink-0 text-text-muted/40 transition-colors group-hover:text-accent" aria-hidden />
                        </Link>
                    </li>
                ))}
            </ul>
        </CMSCard>
    );
}
