"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { saveHero } from "../actions";

export default function Hero({ initialData }: { initialData: UnifiedPortfolioData }) {
    const [form, setForm] = useState({
        eyebrow: initialData.hero.eyebrow,
        experienceBadge: initialData.hero.experienceBadge || "",
        intro: initialData.hero.intro,
        primaryCtaLabel: initialData.hero.primaryCta.label,
        primaryCtaUrl: initialData.hero.primaryCta.url,
        secondaryCtaLabel: initialData.hero.secondaryCta.label,
        secondaryCtaUrl: initialData.hero.secondaryCta.url,
    });

    const [roles, setRoles] = useState<string[]>(initialData.hero.roles || []);
    const [stats, setStats] = useState(initialData.hero.stats || []);

    const handleChange = (field: string, val: string) => setForm((prev) => ({ ...prev, [field]: val }));

    const addRole = () => setRoles([...roles, ""]);

    const moveRole = (from: number, to: number) => {
        if (to < 0 || to >= roles.length) return;
        const updated = [...roles];
        const [moved] = updated.splice(from, 1);
        updated.splice(to, 0, moved);
        setRoles(updated);
    };

    const addStat = () => setStats([...stats, { value: "10+", label: "New Metric" }]);

    const handleSave = async () => {
        await saveHero({ ...form, roles, stats });
    };

    return (
        <CMSPageLayout eyebrow="Hero" title="Hero Section" description="Headline, cycling roles, intro bio, and metrics." onAction={handleSave}>
            {/* ── Badges ── */}
            <CMSCard title="Headline Badges" description="Labels displayed above your name in the hero.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <FormField label="Eyebrow Text" value={form.eyebrow} onChange={(e) => handleChange("eyebrow", e.target.value)} />
                    <FormField label="Experience Badge" value={form.experienceBadge} onChange={(e) => handleChange("experienceBadge", e.target.value)} />
                </div>
            </CMSCard>

            {/* ── Roles ── */}
            <CMSCard
                title="Roles"
                description="Roles that rotate sequentially in the typewriter animation next to your name."
                action={
                    <button
                        type="button"
                        onClick={addRole}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-text-inverse text-xs font-semibold transition-colors cursor-pointer"
                    >
                        <Plus size={13} /> Add Role
                    </button>
                }
            >
                <div className="space-y-2.5">
                    {roles.map((role, idx) => (
                        <div
                            key={idx}
                            className="flex items-center gap-3 p-2.5 bg-surface border border-border-custom/80 hover:border-accent/40 rounded-xl transition-all duration-150 group"
                        >
                            {/* Order indicator */}
                            <span className="w-7 h-7 rounded-lg bg-accent/10 border border-accent/20 text-accent text-[11px] font-mono font-bold flex items-center justify-center flex-shrink-0">
                                {String(idx + 1).padStart(2, "0")}
                            </span>

                            {/* Inline editable role text */}
                            <input
                                type="text"
                                value={role}
                                placeholder="Enter role title (e.g. Next.js Developer)..."
                                onChange={(e) => {
                                    const updated = [...roles];
                                    updated[idx] = e.target.value;
                                    setRoles(updated);
                                }}
                                className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-foreground focus:outline-none placeholder:text-text-muted/40"
                            />

                            {/* Actions: Reorder Up, Reorder Down, Delete */}
                            <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => moveRole(idx, idx - 1)}
                                    className="p-1.5 rounded-md hover:bg-surface-elevated text-text-muted hover:text-foreground disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                                    title="Move up in rotation order"
                                >
                                    <ArrowUp size={13} />
                                </button>
                                <button
                                    type="button"
                                    disabled={idx === roles.length - 1}
                                    onClick={() => moveRole(idx, idx + 1)}
                                    className="p-1.5 rounded-md hover:bg-surface-elevated text-text-muted hover:text-foreground disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                                    title="Move down in rotation order"
                                >
                                    <ArrowDown size={13} />
                                </button>
                                <button
                                    type="button"
                                    disabled={roles.length <= 1}
                                    onClick={() => setRoles(roles.filter((_, i) => i !== idx))}
                                    className="p-1.5 rounded-md hover:bg-red-500/10 text-text-muted hover:text-red-500 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer ml-1"
                                    title="Delete role"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className="flex items-center justify-between pt-1 text-[11px] text-text-muted">
                        <button
                            type="button"
                            onClick={addRole}
                            className="inline-flex items-center gap-1.5 text-accent hover:underline font-semibold cursor-pointer"
                        >
                            <Plus size={12} /> Add another role
                        </button>
                        <span>Typewriter cycles from 01 down to the last role</span>
                    </div>
                </div>
            </CMSCard>

            {/* ── Introduction ── */}
            <CMSCard title="Introduction" description="Short bio displayed beneath your name and roles.">
                <TiptapEditor
                    label="Hero Intro"
                    value={form.intro}
                    onChange={(html) => handleChange("intro", html)}
                    placeholder="Introduce yourself, key strengths, and what drives you..."
                    minHeight="min-h-[120px]"
                />
            </CMSCard>

            {/* ── Action Buttons ── */}
            <CMSCard title="Action Buttons" description="Buttons displayed below your intro text.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <FormField label="Primary CTA Label" value={form.primaryCtaLabel} onChange={(e) => handleChange("primaryCtaLabel", e.target.value)} />
                    <FormField label="Primary CTA URL" value={form.primaryCtaUrl} onChange={(e) => handleChange("primaryCtaUrl", e.target.value)} />
                    <FormField label="Secondary CTA Label" value={form.secondaryCtaLabel} onChange={(e) => handleChange("secondaryCtaLabel", e.target.value)} />
                    <FormField
                        label="Secondary CTA URL"
                        value={form.secondaryCtaUrl}
                        placeholder="Uses Resume from Profile if left blank"
                        onChange={(e) => handleChange("secondaryCtaUrl", e.target.value)}
                    />
                </div>
            </CMSCard>

            {/* ── Key Metrics ── */}
            <CMSCard
                title="Key Metrics"
                description="Live-preview stat tiles displayed in the highlight grid below the hero section."
                action={
                    <button
                        type="button"
                        onClick={addStat}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-text-inverse text-xs font-semibold transition-colors cursor-pointer"
                    >
                        <Plus size={13} /> Add Metric
                    </button>
                }
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat, idx) => (
                        <div
                            key={idx}
                            className="group relative p-4 bg-surface border border-border-custom/80 hover:border-accent/40 rounded-xl transition-all duration-200 flex flex-col items-center justify-between text-center min-h-[145px]"
                        >
                            {/* Card top bar */}
                            <div className="w-full flex items-center justify-between pb-2 border-b border-border-custom/40">
                                <span className="text-[10px] font-mono font-bold text-text-muted bg-surface-elevated px-2 py-0.5 rounded border border-border-custom/60">
                                    METRIC {String(idx + 1).padStart(2, "0")}
                                </span>
                                {stats.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => setStats(stats.filter((_, i) => i !== idx))}
                                        className="p-1 rounded text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                        title="Remove metric"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                )}
                            </div>

                            {/* Bold Accent Value Input */}
                            <div className="w-full my-auto py-2">
                                <input
                                    type="text"
                                    placeholder="e.g. 6+"
                                    value={stat.value}
                                    onChange={(e) => {
                                        const updated = [...stats];
                                        updated[idx] = { ...updated[idx], value: e.target.value };
                                        setStats(updated);
                                    }}
                                    className="w-full text-center text-3xl sm:text-4xl font-extrabold font-mono text-accent bg-transparent focus:outline-none placeholder:text-accent/25 hover:bg-surface-elevated/40 rounded py-1 transition-colors"
                                    title="Metric Value (number or stat)"
                                />
                            </div>

                            {/* Clean Uppercase Label Input */}
                            <div className="w-full pt-2 border-t border-border-custom/40">
                                <input
                                    type="text"
                                    placeholder="e.g. PROJECTS"
                                    value={stat.label}
                                    onChange={(e) => {
                                        const updated = [...stats];
                                        updated[idx] = { ...updated[idx], label: e.target.value };
                                        setStats(updated);
                                    }}
                                    className="w-full text-center text-xs font-mono font-semibold tracking-wider uppercase text-foreground bg-transparent focus:outline-none placeholder:text-text-muted/40 hover:bg-surface-elevated/40 rounded py-1 transition-colors"
                                    title="Metric Subtitle Label"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </CMSCard>
        </CMSPageLayout>
    );
}
