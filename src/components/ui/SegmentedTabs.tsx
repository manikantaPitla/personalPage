"use client";

import { useId, type ReactNode } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
    id: T;
    label?: string;
    icon?: ReactNode;
    title?: string;
    className?: string;
}

type SegmentedTabsVariant = "pill" | "compact" | "chips";

interface SegmentedTabsProps<T extends string> {
    items: ReadonlyArray<TabOption<T>>;
    value: T;
    onChange: (value: T) => void;
    variant?: SegmentedTabsVariant;
    ariaLabel?: string;
    className?: string;
}

const CONTAINER_CLASSES: Record<SegmentedTabsVariant, string> = {
    pill: "inline-flex items-center gap-1 p-1 rounded-xl bg-surface border border-border-custom flex-wrap",
    compact: "inline-flex items-center p-1 rounded-lg bg-surface-elevated/70 border border-border-custom",
    chips: "flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5",
};

const INDICATOR_CLASSES: Record<SegmentedTabsVariant, string> = {
    pill: "rounded-lg bg-accent shadow-xs",
    compact: "rounded-md bg-surface shadow-xs",
    chips: "rounded-[7px] bg-accent",
};

const INNER_GAP_CLASSES: Record<SegmentedTabsVariant, string> = {
    pill: "gap-2",
    compact: "gap-1.5",
    chips: "gap-1.5",
};

export default function SegmentedTabs<T extends string>({ items, value, onChange, variant = "pill", ariaLabel, className }: SegmentedTabsProps<T>) {
    const groupId = useId();

    return (
        <LayoutGroup id={groupId}>
            <div role="tablist" aria-label={ariaLabel} className={cn(CONTAINER_CLASSES[variant], className)}>
                {items.map((item) => {
                    const active = value === item.id;

                    const itemClass =
                        variant === "chips"
                            ? cn(
                                  "relative inline-flex items-center justify-center px-3 py-1.5 rounded-lg border text-xs font-medium shrink-0 transition-colors duration-200 cursor-pointer",
                                  active
                                      ? "text-text-inverse border-accent font-semibold shadow-xs"
                                      : "bg-surface border-border-custom text-text-muted hover:text-foreground hover:bg-surface-elevated"
                              )
                            : variant === "compact"
                              ? cn(
                                    "relative inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors duration-200 cursor-pointer",
                                    active ? "text-accent font-semibold" : "text-text-muted hover:text-foreground"
                                )
                              : cn(
                                    "relative inline-flex items-center justify-center px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer",
                                    active ? "text-text-inverse" : "text-text-muted hover:text-foreground"
                                );

                    return (
                        <motion.button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            title={item.title}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onChange(item.id)}
                            className={cn(itemClass, item.className)}
                        >
                            {active && (
                                <motion.span
                                    layoutId={`segmented-tab-indicator-${groupId}`}
                                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                    aria-hidden
                                    className={cn("absolute inset-0 pointer-events-none", INDICATOR_CLASSES[variant])}
                                />
                            )}
                            <span className={cn("relative z-10 inline-flex items-center", INNER_GAP_CLASSES[variant])}>
                                {item.icon}
                                {item.label && <span>{item.label}</span>}
                            </span>
                        </motion.button>
                    );
                })}
            </div>
        </LayoutGroup>
    );
}
