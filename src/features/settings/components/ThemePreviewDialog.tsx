"use client";

import { ArrowRight, Download, ExternalLink, Moon, Sun } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import SegmentedTabs from "@/components/ui/SegmentedTabs";

interface ThemePreviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    previewTheme: "dark" | "light";
    onPreviewThemeChange: (theme: "dark" | "light") => void;
    activePreviewAccent: string;
}

export default function ThemePreviewDialog({ open, onOpenChange, previewTheme, onPreviewThemeChange, activePreviewAccent }: ThemePreviewDialogProps) {
    const themeClass = previewTheme === "dark" ? "theme-preview-dark" : "theme-preview-light";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-6" aria-describedby={undefined}>
                <DialogHeader className="pb-3 border-b border-border-custom">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-6">
                        <div>
                            <DialogTitle className="text-base font-bold text-foreground">Theme Component Preview</DialogTitle>
                            <p className="text-xs text-text-muted mt-0.5">Live simulation of accent colors in {previewTheme} mode.</p>
                        </div>

                        <SegmentedTabs
                            ariaLabel="Preview theme mode"
                            value={previewTheme}
                            onChange={onPreviewThemeChange}
                            className="self-start sm:self-auto"
                            items={[
                                { id: "dark", label: "Dark View", icon: <Moon size={11} /> },
                                { id: "light", label: "Light View", icon: <Sun size={11} /> },
                            ]}
                        />
                    </div>
                </DialogHeader>

                <div
                    className={`${themeClass} p-5 sm:p-6 rounded-2xl border transition-colors duration-200 space-y-6 shadow-sm mt-3`}
                    style={{
                        backgroundColor: "var(--preview-bg)",
                        borderColor: "var(--preview-border)",
                        color: "var(--preview-fg)",
                    }}
                >
                    <div className="pb-4 border-b" style={{ borderColor: "var(--preview-border)" }}>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="h-px w-6 flex-shrink-0" style={{ backgroundColor: activePreviewAccent }} />
                            <span className="font-mono text-xs font-semibold tracking-widest uppercase" style={{ color: activePreviewAccent }}>
                                Section Header · Featured Work
                            </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight">Crafting Resilient Digital Products</h3>
                        <p className="text-xs mt-1 opacity-70">Demonstrating dynamic adaptation to active accent color in {previewTheme} mode.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <span
                            className="font-mono inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
                            style={{
                                backgroundColor: `${activePreviewAccent}18`,
                                borderColor: `${activePreviewAccent}35`,
                                color: activePreviewAccent,
                            }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: activePreviewAccent }} />
                            Available for Work
                        </span>

                        <div className="flex items-center gap-2 font-mono text-xs">
                            <span className="text-base font-bold" style={{ color: activePreviewAccent }}>
                                [
                            </span>
                            <span className="font-semibold">Full Stack Engineer</span>
                            <span className="text-base font-bold" style={{ color: activePreviewAccent }}>
                                ]
                            </span>
                        </div>

                        <span
                            className="font-mono text-xs font-semibold underline decoration-2 underline-offset-4 cursor-pointer inline-flex items-center gap-1"
                            style={{ color: activePreviewAccent }}
                        >
                            <span>manikantapitla.in</span>
                            <ExternalLink size={12} />
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 text-white shadow-xs transition-transform active:scale-95 cursor-pointer"
                            style={{
                                backgroundColor: activePreviewAccent,
                                boxShadow: `0 4px 14px ${activePreviewAccent}35`,
                            }}
                        >
                            <span>Explore Projects</span>
                            <ArrowRight size={13} />
                        </button>

                        <button
                            type="button"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 border transition-colors cursor-pointer"
                            style={{
                                borderColor: `${activePreviewAccent}50`,
                                color: activePreviewAccent,
                                backgroundColor: `${activePreviewAccent}08`,
                            }}
                        >
                            <Download size={13} />
                            <span>Download CV</span>
                        </button>
                    </div>

                    <div className="p-4 rounded-xl border relative" style={{ borderColor: "var(--preview-border)", backgroundColor: "var(--preview-card)" }}>
                        <div className="relative pl-6">
                            <div
                                className="absolute left-[5px] top-2 bottom-0 w-px"
                                style={{ background: `linear-gradient(to bottom, ${activePreviewAccent}, ${activePreviewAccent}10)` }}
                            />
                            <div
                                className="absolute left-0 top-1.5 w-3 h-3 rounded-full border-2"
                                style={{
                                    borderColor: activePreviewAccent,
                                    backgroundColor: "var(--preview-card)",
                                    boxShadow: `0 0 10px ${activePreviewAccent}50`,
                                }}
                            />
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: activePreviewAccent }}>
                                    2024 — Present
                                </span>
                                <span className="text-xs opacity-40">·</span>
                                <span className="text-xs font-bold">Senior Software Engineer</span>
                            </div>
                            <p className="text-xs font-medium mt-0.5" style={{ color: activePreviewAccent }}>
                                Product Engineering &amp; Platform Architecture
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div
                            className="p-4 rounded-xl border transition-all"
                            style={{
                                borderColor: `${activePreviewAccent}35`,
                                backgroundColor: "var(--preview-card)",
                                boxShadow: `0 4px 18px ${activePreviewAccent}10`,
                            }}
                        >
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                                <span className="font-mono text-[10px] font-bold tracking-wider" style={{ color: activePreviewAccent }}>
                                    #01 · FULL STACK
                                </span>
                                <span
                                    className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded border"
                                    style={{
                                        backgroundColor: `${activePreviewAccent}15`,
                                        color: activePreviewAccent,
                                        borderColor: `${activePreviewAccent}30`,
                                    }}
                                >
                                    2025
                                </span>
                            </div>
                            <h5 className="text-sm font-bold mb-1">Portfolio &amp; Headless CMS</h5>
                            <p className="text-xs opacity-75 mb-3 line-clamp-2">
                                Next.js 16 App Router platform with Neon PostgreSQL, Turbopack, and Tailwind.
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {["Next.js", "TypeScript", "Drizzle", "Tailwind"].map((tech) => (
                                    <span
                                        key={tech}
                                        className="font-mono text-[10px] px-2 py-0.5 rounded border"
                                        style={{
                                            borderColor: "var(--preview-border)",
                                            backgroundColor: "var(--preview-card-alt)",
                                        }}
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div
                            className="p-4 rounded-xl border flex flex-col justify-between"
                            style={{ borderColor: "var(--preview-border)", backgroundColor: "var(--preview-card)" }}
                        >
                            <div>
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider block mb-1 text-text-muted">
                                    Form Focus State
                                </span>
                                <p className="text-xs font-medium mb-3">Accent outline and submit button interaction</p>
                                <input
                                    type="text"
                                    readOnly
                                    value="visitor@portfolio.com"
                                    className="w-full text-xs font-mono px-3 py-2 rounded-lg border outline-none"
                                    style={{
                                        borderColor: activePreviewAccent,
                                        backgroundColor: "var(--preview-card-alt)",
                                        boxShadow: `0 0 0 2px ${activePreviewAccent}25`,
                                    }}
                                />
                            </div>
                            <button
                                type="button"
                                className="mt-3 w-full py-2 text-xs font-semibold text-white rounded-lg shadow-xs"
                                style={{ backgroundColor: activePreviewAccent }}
                            >
                                Send Message
                            </button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
