"use client";

import { useEffect, useRef, useState } from "react";
import {
    Briefcase,
    ChevronDown,
    ChevronUp,
    Download,
    Eye,
    FileText,
    FolderGit2,
    GraduationCap,
    Maximize2,
    PenLine,
    RotateCcw,
    Sparkles,
    User,
    Wrench,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import { useResumeSession } from "@/hooks/useResumeSession";
import ResumePreview from "@/components/resume-builder/ResumePreview";
import PersonalForm from "@/components/resume-builder/form/PersonalForm";
import ExperienceForm from "@/components/resume-builder/form/ExperienceForm";
import EducationForm from "@/components/resume-builder/form/EducationForm";
import SkillsForm from "@/components/resume-builder/form/SkillsForm";
import ProjectsForm from "@/components/resume-builder/form/ProjectsForm";
import { hasResumeContent } from "@/components/resume-builder/templates/templateUtils";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { createSampleResume } from "@/data/sampleResume";
import type { ResumeTemplate } from "@/types/resume";

type SectionKey = "personal" | "experience" | "education" | "skills" | "projects";
type MobileTab = "edit" | "preview";

const ACCENT_PRESETS = [
    { label: "Cobalt", value: "#2563eb" },
    { label: "Emerald", value: "#059669" },
    { label: "Violet", value: "#7c3aed" },
    { label: "Crimson", value: "#dc2626" },
    { label: "Slate", value: "#334155" },
] as const;

const A4_WIDTH_PX = 793.7; // 210mm at 96dpi
const A4_HEIGHT_PX = 1122.5; // 297mm at 96dpi

export default function ResumeBuilderPage() {
    const { data, setData, clearSession, hydrated } = useResumeSession();
    const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
    const [openSection, setOpenSection] = useState<SectionKey | null>("personal");
    const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
    const [zoomMode, setZoomMode] = useState<"fit" | number>("fit");
    const [fitScale, setFitScale] = useState(0.8);
    const [clearDialogOpen, setClearDialogOpen] = useState(false);
    const [sampleDialogOpen, setSampleDialogOpen] = useState(false);
    const canvasRef = useRef<HTMLDivElement | null>(null);

    // Fetch published templates from DB (public read-only)
    useEffect(() => {
        fetch("/api/resume-templates")
            .then((r) => r.json())
            .then((list: unknown) => {
                if (!Array.isArray(list)) return;
                const typed = list as ResumeTemplate[];
                setTemplates(typed);
                if (typed.length > 0) {
                    const def = typed.find((t) => t.isDefault) ?? typed[0];
                    setData((prev) => (prev.selectedTemplateSlug ? prev : { ...prev, selectedTemplateSlug: def.slug }));
                }
            })
            .catch(() => {
                // DB templates unavailable — preview defaults to Modern layout
            });
    }, [setData]);

    // Measure preview viewport to compute responsive "Fit" zoom
    useEffect(() => {
        const el = canvasRef.current;
        if (!el) return;

        const updateFit = () => {
            const available = Math.max(el.clientWidth - 64, 260);
            const next = Math.min(0.9, Math.max(0.38, available / A4_WIDTH_PX));
            setFitScale(Number(next.toFixed(2)));
        };

        updateFit();
        const observer = new ResizeObserver(updateFit);
        observer.observe(el);
        return () => observer.disconnect();
    }, [hydrated, mobileTab]);

    const activeTemplate = templates.find((t) => t.slug === data.selectedTemplateSlug) ?? templates[0] ?? null;
    const activeAccent = data.accentOverride || activeTemplate?.accentColor || "#2563eb";
    const hasContent = hasResumeContent(data);
    const effectiveScale = zoomMode === "fit" ? fitScale : zoomMode;

    function applySample() {
        const slug = data.selectedTemplateSlug || activeTemplate?.slug || "modern";
        setData(createSampleResume(slug));
    }

    function handleSampleClick() {
        if (hasContent) {
            setSampleDialogOpen(true);
        } else {
            applySample();
        }
    }

    function handleExportPdf() {
        const prevTitle = document.title;
        const cleanName = data.personal.fullName
            .trim()
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "_");
        if (cleanName) {
            document.title = `${cleanName}_Resume`;
        }
        const restoreTitle = () => {
            document.title = prevTitle;
            window.removeEventListener("afterprint", restoreTitle);
        };
        window.addEventListener("afterprint", restoreTitle);
        window.print();
    }

    function stepZoom(delta: number) {
        const base = effectiveScale;
        const next = Math.min(1.2, Math.max(0.45, Number((base + delta).toFixed(2))));
        setZoomMode(next);
    }

    const sections: {
        key: SectionKey;
        label: string;
        icon: typeof User;
        count?: number;
        complete: boolean;
    }[] = [
        {
            key: "personal",
            label: "Personal & Summary",
            icon: User,
            complete: Boolean(data.personal.fullName.trim() && data.personal.email.trim()),
        },
        {
            key: "experience",
            label: "Experience",
            icon: Briefcase,
            count: data.experience.length,
            complete: data.experience.length > 0,
        },
        {
            key: "education",
            label: "Education",
            icon: GraduationCap,
            count: data.education.length,
            complete: data.education.length > 0,
        },
        {
            key: "skills",
            label: "Skills",
            icon: Wrench,
            count: data.skillGroups.length,
            complete: data.skillGroups.length > 0,
        },
        {
            key: "projects",
            label: "Projects",
            icon: FolderGit2,
            count: data.projects.length,
            complete: data.projects.length > 0,
        },
    ];

    if (!hydrated) {
        return <div className="flex items-center justify-center h-screen bg-background text-text-muted text-sm font-mono">Loading workspace...</div>;
    }

    return (
        <>
            <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          html, body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          #resume-print-scale-box {
            width: auto !important;
            height: auto !important;
            min-height: 0 !important;
          }
          #resume-print-preview-wrap {
            transform: none !important;
            filter: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>

            <div className="min-h-screen bg-background text-foreground flex flex-col print:block print:min-h-0 print:bg-white">
                {/* Top Studio Bar */}
                <header className="sticky top-0 z-30 border-b border-border-custom bg-surface/90 backdrop-blur-md print:hidden">
                    <div className="max-w-[1600px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
                        {/* Brand */}
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-accent-soft border border-accent/20 flex items-center justify-center text-accent shrink-0">
                                <FileText size={16} />
                            </div>
                            <h1 className="font-semibold text-sm sm:text-base tracking-tight truncate">Resume Studio</h1>
                        </div>

                        {/* Center: Template switcher */}
                        {templates.length > 0 && (
                            <div className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-background border border-border-custom">
                                {templates.map((t) => {
                                    const selected = (data.selectedTemplateSlug || activeTemplate?.slug) === t.slug;
                                    return (
                                        <button
                                            key={t.slug}
                                            type="button"
                                            onClick={() =>
                                                setData((prev) => ({
                                                    ...prev,
                                                    selectedTemplateSlug: t.slug,
                                                    accentOverride: "",
                                                }))
                                            }
                                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                                                selected
                                                    ? "bg-surface text-foreground shadow-sm border border-border-custom"
                                                    : "text-text-muted hover:text-foreground"
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.accentColor }} />
                                            {t.name}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Right: Studio actions */}
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={handleSampleClick}
                                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-text-muted hover:text-foreground hover:bg-foreground/5 border border-border-custom transition-colors cursor-pointer"
                                title="Load example resume data"
                            >
                                <Sparkles size={13} className="text-accent" />
                                Sample
                            </button>

                            {hasContent && (
                                <button
                                    type="button"
                                    onClick={() => setClearDialogOpen(true)}
                                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                    title="Reset resume data"
                                >
                                    <RotateCcw size={13} />
                                    Reset
                                </button>
                            )}

                            <ThemeToggle />

                            <button
                                type="button"
                                onClick={handleExportPdf}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-accent hover:bg-accent-hover text-white shadow-sm transition-colors cursor-pointer"
                            >
                                <Download size={14} />
                                <span>Export PDF</span>
                            </button>
                        </div>
                    </div>

                    {/* Mobile template + Editor/Preview tabs */}
                    <div className="lg:hidden border-t border-border-custom px-4 py-2 flex items-center justify-between gap-2 bg-surface">
                        <div className="inline-flex p-0.5 rounded-lg bg-background border border-border-custom">
                            <button
                                type="button"
                                onClick={() => setMobileTab("edit")}
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                    mobileTab === "edit" ? "bg-surface text-foreground shadow-sm" : "text-text-muted"
                                }`}
                            >
                                <PenLine size={12} />
                                Editor
                            </button>
                            <button
                                type="button"
                                onClick={() => setMobileTab("preview")}
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                    mobileTab === "preview" ? "bg-surface text-foreground shadow-sm" : "text-text-muted"
                                }`}
                            >
                                <Eye size={12} />
                                Preview
                            </button>
                        </div>

                        {templates.length > 0 && (
                            <select
                                aria-label="Resume template"
                                value={data.selectedTemplateSlug || activeTemplate?.slug || ""}
                                onChange={(e) =>
                                    setData((prev) => ({
                                        ...prev,
                                        selectedTemplateSlug: e.target.value,
                                        accentOverride: "",
                                    }))
                                }
                                className="md:hidden px-2.5 py-1 rounded-lg bg-background border border-border-custom text-xs font-medium text-foreground focus:outline-none focus:border-accent"
                            >
                                {templates.map((t) => (
                                    <option key={t.slug} value={t.slug}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                </header>

                {/* Main Split Workspace */}
                <div className="flex-1 max-w-[1600px] mx-auto w-full flex flex-col lg:flex-row print:block print:max-w-none">
                    {/* Left: Structured Form Editor */}
                    <aside
                        className={`w-full lg:w-[440px] xl:w-[480px] shrink-0 border-r border-border-custom bg-surface/40 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14 print:hidden ${
                            mobileTab === "edit" ? "block" : "hidden lg:block"
                        }`}
                    >
                        <div className="p-4 sm:p-5 space-y-2.5">
                            {/* Mobile utility row */}
                            <div className="flex sm:hidden items-center justify-end gap-2 pb-2 border-b border-border-custom">
                                <button
                                    type="button"
                                    onClick={handleSampleClick}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-border-custom text-text-muted hover:text-foreground cursor-pointer"
                                >
                                    <Sparkles size={12} className="text-accent" />
                                    Sample
                                </button>
                                {hasContent && (
                                    <button
                                        type="button"
                                        onClick={() => setClearDialogOpen(true)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-red-500 bg-red-500/10 cursor-pointer"
                                    >
                                        <RotateCcw size={12} />
                                        Reset
                                    </button>
                                )}
                            </div>

                            {sections.map(({ key, label, icon: Icon, count, complete }) => {
                                const isOpen = openSection === key;
                                return (
                                    <div
                                        key={key}
                                        className={`border rounded-xl overflow-hidden transition-colors ${
                                            isOpen ? "border-border-custom bg-surface shadow-sm" : "border-border-custom bg-surface/60 hover:bg-surface"
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenSection(isOpen ? null : key)}
                                            className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-medium cursor-pointer"
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <span
                                                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                                                        isOpen ? "bg-accent-soft text-accent" : "bg-background text-text-muted border border-border-custom"
                                                    }`}
                                                >
                                                    <Icon size={14} />
                                                </span>
                                                <span className="font-semibold text-foreground">{label}</span>
                                                {typeof count === "number" && count > 0 && (
                                                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-background border border-border-custom text-text-muted">
                                                        {count}
                                                    </span>
                                                )}
                                            </span>

                                            <span className="flex items-center gap-2">
                                                {complete && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Section populated" />}
                                                {isOpen ? (
                                                    <ChevronUp size={15} className="text-text-muted" />
                                                ) : (
                                                    <ChevronDown size={15} className="text-text-muted" />
                                                )}
                                            </span>
                                        </button>

                                        {isOpen && (
                                            <div className="px-4 pb-4 pt-3 border-t border-border-custom">
                                                {key === "personal" && <PersonalForm data={data} onChange={setData} />}
                                                {key === "experience" && <ExperienceForm data={data} onChange={setData} />}
                                                {key === "education" && <EducationForm data={data} onChange={setData} />}
                                                {key === "skills" && <SkillsForm data={data} onChange={setData} />}
                                                {key === "projects" && <ProjectsForm data={data} onChange={setData} />}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </aside>

                    {/* Right: Live A4 Canvas */}
                    <main
                        ref={canvasRef}
                        className={`flex-1 overflow-auto p-4 sm:p-6 flex flex-col items-center print:overflow-visible print:bg-white print:p-0 print:block ${
                            mobileTab === "preview" ? "flex" : "hidden lg:flex"
                        }`}
                        style={{
                            backgroundColor: "var(--background)",
                            backgroundImage: "radial-gradient(color-mix(in srgb, var(--foreground) 12%, transparent) 1px, transparent 1px)",
                            backgroundSize: "18px 18px",
                        }}
                    >
                        {/* Floating Canvas Controls */}
                        <div className="w-full max-w-[794px] mb-4 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-surface/90 backdrop-blur-md border border-border-custom shadow-sm print:hidden">
                            <div className="flex items-center gap-2.5 text-xs">
                                <span className="font-mono text-text-muted">A4 · 210 × 297 mm</span>
                                {activeTemplate && <span className="hidden sm:inline text-text-muted/60">· {activeTemplate.name}</span>}
                            </div>

                            {/* Session Accent Swatches */}
                            <div className="flex items-center gap-2">
                                <span className="text-[11px] text-text-muted hidden sm:inline">Accent</span>
                                {activeTemplate && (
                                    <button
                                        type="button"
                                        onClick={() => setData((prev) => ({ ...prev, accentOverride: "" }))}
                                        title={`Template default (${activeTemplate.accentColor})`}
                                        className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                                            !data.accentOverride || activeAccent.toLowerCase() === activeTemplate.accentColor.toLowerCase()
                                                ? "ring-2 ring-offset-2 ring-offset-surface ring-foreground/80 scale-110"
                                                : "border border-border-custom hover:scale-110"
                                        }`}
                                        style={{ backgroundColor: activeTemplate.accentColor }}
                                    />
                                )}
                                {ACCENT_PRESETS.filter(
                                    (preset) => !activeTemplate || preset.value.toLowerCase() !== activeTemplate.accentColor.toLowerCase()
                                ).map((preset) => {
                                    const active = Boolean(data.accentOverride) && activeAccent.toLowerCase() === preset.value.toLowerCase();
                                    return (
                                        <button
                                            key={preset.value}
                                            type="button"
                                            onClick={() => setData((prev) => ({ ...prev, accentOverride: preset.value }))}
                                            title={preset.label}
                                            className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                                                active
                                                    ? "ring-2 ring-offset-2 ring-offset-surface ring-foreground/80 scale-110"
                                                    : "border border-border-custom hover:scale-110"
                                            }`}
                                            style={{ backgroundColor: preset.value }}
                                        />
                                    );
                                })}
                            </div>

                            {/* Zoom controls */}
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => stepZoom(-0.1)}
                                    className="p-1 rounded-md text-text-muted hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                                    title="Zoom out"
                                    aria-label="Zoom out"
                                >
                                    <ZoomOut size={14} />
                                </button>
                                <span className="text-[11px] font-mono w-10 text-center text-foreground tabular-nums">{Math.round(effectiveScale * 100)}%</span>
                                <button
                                    type="button"
                                    onClick={() => stepZoom(0.1)}
                                    className="p-1 rounded-md text-text-muted hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                                    title="Zoom in"
                                    aria-label="Zoom in"
                                >
                                    <ZoomIn size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setZoomMode("fit")}
                                    className={`inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                                        zoomMode === "fit" ? "bg-accent-soft text-accent" : "text-text-muted hover:text-foreground hover:bg-foreground/5"
                                    }`}
                                    title="Fit page to screen"
                                >
                                    <Maximize2 size={11} />
                                    Fit
                                </button>
                            </div>
                        </div>

                        {/* Scaled Paper Box — reserves exact scaled dimensions to avoid dead scroll space */}
                        <div
                            id="resume-print-scale-box"
                            className="mx-auto shrink-0"
                            style={{
                                width: `${A4_WIDTH_PX * effectiveScale}px`,
                                minHeight: `${A4_HEIGHT_PX * effectiveScale}px`,
                            }}
                        >
                            <div
                                id="resume-print-preview-wrap"
                                className="origin-top-left rounded-sm print:rounded-none"
                                style={{
                                    width: "210mm",
                                    transform: `scale(${effectiveScale})`,
                                    boxShadow: "0 12px 36px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.06)",
                                }}
                            >
                                <ResumePreview data={data} template={activeTemplate} onLoadSample={handleSampleClick} />
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            {/* Confirmation Dialogs */}
            <ConfirmDialog
                isOpen={clearDialogOpen}
                onOpenChange={setClearDialogOpen}
                title="Reset resume workspace?"
                description="This will clear all entered sections from this browser tab. This action cannot be undone."
                confirmLabel="Reset All"
                onConfirm={() => {
                    clearSession();
                    if (activeTemplate) {
                        setData((prev) => ({ ...prev, selectedTemplateSlug: activeTemplate.slug }));
                    }
                }}
            />

            <ConfirmDialog
                isOpen={sampleDialogOpen}
                onOpenChange={setSampleDialogOpen}
                title="Load sample resume?"
                description="This will replace your current entries in this tab with an example software engineer resume."
                confirmLabel="Load Sample"
                destructive={false}
                icon={<Sparkles size={18} />}
                onConfirm={applySample}
            />
        </>
    );
}
