import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

interface BadgeProps {
  tone?: BadgeTone;
  /** Show a small status dot before the label. */
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const TONES: Record<BadgeTone, { box: string; dot: string }> = {
  neutral: { box: "bg-foreground/[0.06] text-text-muted", dot: "bg-text-muted" },
  accent: { box: "bg-accent-soft text-accent", dot: "bg-accent" },
  success: {
    box: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  warning: { box: "bg-amber-500/12 text-amber-700 dark:text-amber-400", dot: "bg-amber-500" },
  danger: { box: "bg-red-500/10 text-red-700 dark:text-red-400", dot: "bg-red-500" },
};

export default function Badge({ tone = "neutral", dot = false, children, className }: BadgeProps) {
  const t = TONES[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        t.box,
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}
