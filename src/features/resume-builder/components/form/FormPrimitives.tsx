"use client";

import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

const INPUT_CLASS =
    "w-full px-3 py-2 rounded-lg bg-background border border-border-custom text-sm text-foreground placeholder:text-text-muted/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export function FormField({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
                <label className="text-xs font-medium text-text-muted">{label}</label>
                {hint && <span className="text-[11px] text-text-muted/70">{hint}</span>}
            </div>
            {children}
        </div>
    );
}

export function TextInput({
    value,
    onChange,
    placeholder,
    disabled,
    type = "text",
}: {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    disabled?: boolean;
    type?: string;
}) {
    return <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} className={INPUT_CLASS} />;
}

export function TextArea({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (val: string) => void; placeholder?: string; rows?: number }) {
    return (
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            className={`${INPUT_CLASS} resize-y leading-relaxed`}
        />
    );
}

interface RepeatableCardProps {
    title: string;
    subtitle?: string;
    index: number;
    total: number;
    isExpanded: boolean;
    onToggleExpand: () => void;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onRemove: () => void;
    children: ReactNode;
}

export function RepeatableCard({ title, subtitle, index, total, isExpanded, onToggleExpand, onMoveUp, onMoveDown, onRemove, children }: RepeatableCardProps) {
    return (
        <div className="border border-border-custom rounded-xl bg-background/50 overflow-hidden transition-colors">
            <div className="flex items-center gap-2 px-3 py-2.5 bg-surface/60">
                <button type="button" onClick={onToggleExpand} className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer">
                    {isExpanded ? <ChevronUp size={14} className="text-text-muted shrink-0" /> : <ChevronDown size={14} className="text-text-muted shrink-0" />}
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{title}</p>
                        {subtitle && <p className="text-[11px] text-text-muted truncate">{subtitle}</p>}
                    </div>
                </button>

                <div className="flex items-center gap-0.5 shrink-0">
                    <button
                        type="button"
                        onClick={onMoveUp}
                        disabled={index === 0}
                        className="p-1.5 rounded-md text-text-muted hover:text-foreground hover:bg-foreground/5 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        title="Move up"
                        aria-label="Move item up"
                    >
                        <ArrowUp size={13} />
                    </button>
                    <button
                        type="button"
                        onClick={onMoveDown}
                        disabled={index === total - 1}
                        className="p-1.5 rounded-md text-text-muted hover:text-foreground hover:bg-foreground/5 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        title="Move down"
                        aria-label="Move item down"
                    >
                        <ArrowDown size={13} />
                    </button>
                    <button
                        type="button"
                        onClick={onRemove}
                        className="p-1.5 rounded-md text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Delete item"
                        aria-label="Delete item"
                    >
                        <Trash2 size={13} />
                    </button>
                </div>
            </div>

            {isExpanded && <div className="p-3.5 pt-3 border-t border-border-custom space-y-3">{children}</div>}
        </div>
    );
}

export function AddEntryButton({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-border-custom text-xs font-semibold text-accent hover:border-accent hover:bg-accent-soft/50 transition-colors cursor-pointer"
        >
            <Plus size={14} />
            {label}
        </button>
    );
}

export function moveArrayItem<T>(items: T[], from: number, to: number): T[] {
    if (to < 0 || to >= items.length) return items;
    const copy = [...items];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    return copy;
}
