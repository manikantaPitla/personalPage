"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Check, X, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { createResumeTemplate, deleteResumeTemplate, updateResumeTemplate } from "../actions/template.actions";
import type { ResumeTemplate } from "../types";

type TemplateFormState = Omit<ResumeTemplate, "id">;

const LAYOUTS: ReadonlyArray<ResumeTemplate["layout"]> = ["single-column", "two-column"];

const EMPTY_FORM: TemplateFormState = {
    name: "",
    slug: "",
    description: "",
    layout: "single-column",
    fontHeading: "Inter",
    fontBody: "Inter",
    primaryColor: "#111827",
    accentColor: "#2563eb",
    isDefault: false,
    isPublished: true,
    sortOrder: 0,
};

export default function TemplateManagerView({ initial }: { initial: ResumeTemplate[] }) {
    const [templates, setTemplates] = useState<ResumeTemplate[]>(initial);
    const [editing, setEditing] = useState<number | "new" | null>(null);
    const [form, setForm] = useState<TemplateFormState>({ ...EMPTY_FORM });
    const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
    const [isPending, startTransition] = useTransition();

    const updateTemplateField = <K extends keyof TemplateFormState>(key: K, value: TemplateFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const openNew = () => {
        setForm({ ...EMPTY_FORM });
        setEditing("new");
    };

    const openEdit = (template: ResumeTemplate) => {
        setForm({
            name: template.name,
            slug: template.slug,
            description: template.description,
            layout: template.layout,
            fontHeading: template.fontHeading,
            fontBody: template.fontBody,
            primaryColor: template.primaryColor,
            accentColor: template.accentColor,
            isDefault: template.isDefault,
            isPublished: template.isPublished,
            sortOrder: template.sortOrder,
        });
        setEditing(template.id);
    };

    const handleSave = () => {
        startTransition(async () => {
            try {
                if (editing === "new") {
                    const res = await createResumeTemplate(form);
                    if (res.success) {
                        setTemplates((prev) => [...prev, { ...form, id: res.id }]);
                        toast.success("Template created");
                        setEditing(null);
                    }
                } else if (typeof editing === "number") {
                    await updateResumeTemplate(editing, form);
                    setTemplates((prev) => prev.map((t) => (t.id === editing ? { ...t, ...form } : t)));
                    toast.success("Template updated");
                    setEditing(null);
                }
            } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : "Failed to save template";
                toast.error(msg);
            }
        });
    };

    const confirmDelete = () => {
        if (pendingDeleteId === null) return;
        const targetId = pendingDeleteId;
        setPendingDeleteId(null);

        startTransition(async () => {
            try {
                await deleteResumeTemplate(targetId);
                setTemplates((prev) => prev.filter((t) => t.id !== targetId));
                toast.success("Template deleted");
            } catch {
                toast.error("Failed to delete template");
            }
        });
    };

    return (
        <CMSPageLayout
            eyebrow="Resume Builder"
            title="Templates"
            description={
                <>
                    Manage public resume templates.{" "}
                    <a href="/resume-builder" target="_blank" rel="noopener noreferrer" className="text-accent inline-flex items-center gap-1 hover:underline">
                        Open builder <ExternalLink size={12} />
                    </a>
                </>
            }
            hideSaveButton
            extraActions={
                <button
                    type="button"
                    onClick={openNew}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors cursor-pointer shrink-0"
                >
                    <Plus size={15} /> New Template
                </button>
            }
        >
            {editing !== null && (
                <div className="border border-border-custom rounded-xl p-5 bg-surface space-y-4">
                    <h2 className="text-sm font-semibold">{editing === "new" ? "New Template" : "Edit Template"}</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <TemplateField label="Name">
                            <TemplateInput value={form.name} onChange={(v) => updateTemplateField("name", v)} placeholder="Modern" />
                        </TemplateField>
                        <TemplateField label="Slug (unique, lowercase)">
                            <TemplateInput
                                value={form.slug}
                                onChange={(v) => updateTemplateField("slug", v.toLowerCase().replace(/\s+/g, "-"))}
                                placeholder="modern"
                            />
                        </TemplateField>
                    </div>
                    <TemplateField label="Description">
                        <TemplateInput
                            value={form.description}
                            onChange={(v) => updateTemplateField("description", v)}
                            placeholder="Short description shown to users"
                        />
                    </TemplateField>
                    <div className="grid grid-cols-2 gap-3">
                        <TemplateField label="Layout">
                            <select
                                value={form.layout}
                                onChange={(e) => updateTemplateField("layout", e.target.value as ResumeTemplate["layout"])}
                                className="w-full px-3 py-2 rounded-md bg-background border border-border-custom text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                            >
                                {LAYOUTS.map((layout) => (
                                    <option key={layout} value={layout}>
                                        {layout}
                                    </option>
                                ))}
                            </select>
                        </TemplateField>
                        <TemplateField label="Sort Order">
                            <TemplateInput value={String(form.sortOrder)} onChange={(v) => updateTemplateField("sortOrder", Number(v) || 0)} placeholder="0" />
                        </TemplateField>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <TemplateField label="Font Heading">
                            <TemplateInput value={form.fontHeading} onChange={(v) => updateTemplateField("fontHeading", v)} placeholder="Inter" />
                        </TemplateField>
                        <TemplateField label="Font Body">
                            <TemplateInput value={form.fontBody} onChange={(v) => updateTemplateField("fontBody", v)} placeholder="Inter" />
                        </TemplateField>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <TemplateField label="Primary Color">
                            <div className="flex gap-2 items-center">
                                <input
                                    type="color"
                                    value={form.primaryColor}
                                    onChange={(e) => updateTemplateField("primaryColor", e.target.value)}
                                    className="w-9 h-9 rounded border border-border-custom cursor-pointer"
                                />
                                <TemplateInput value={form.primaryColor} onChange={(v) => updateTemplateField("primaryColor", v)} placeholder="#111827" />
                            </div>
                        </TemplateField>
                        <TemplateField label="Accent Color">
                            <div className="flex gap-2 items-center">
                                <input
                                    type="color"
                                    value={form.accentColor}
                                    onChange={(e) => updateTemplateField("accentColor", e.target.value)}
                                    className="w-9 h-9 rounded border border-border-custom cursor-pointer"
                                />
                                <TemplateInput value={form.accentColor} onChange={(v) => updateTemplateField("accentColor", v)} placeholder="#2563eb" />
                            </div>
                        </TemplateField>
                    </div>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isPublished}
                                onChange={(e) => updateTemplateField("isPublished", e.target.checked)}
                                className="rounded accent-accent"
                            />
                            Published
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isDefault}
                                onChange={(e) => updateTemplateField("isDefault", e.target.checked)}
                                className="rounded accent-accent"
                            />
                            Default template
                        </label>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={isPending}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 cursor-pointer transition-colors"
                        >
                            <Check size={14} /> {isPending ? "Saving..." : "Save"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setEditing(null)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-custom text-sm text-text-muted hover:text-foreground cursor-pointer transition-colors"
                        >
                            <X size={14} /> Cancel
                        </button>
                    </div>
                </div>
            )}

            <div className="space-y-3">
                {templates.length === 0 && (
                    <p className="text-sm text-text-muted text-center py-10">No templates yet. Click &quot;New Template&quot; to add one.</p>
                )}
                {templates.map((template) => (
                    <div key={template.id} className="flex items-center gap-4 border border-border-custom rounded-xl px-4 py-3 bg-surface">
                        <div className="flex gap-2 items-center shrink-0">
                            <div
                                className="w-5 h-5 rounded-full border border-border-custom"
                                style={{ background: template.accentColor }}
                                title={template.accentColor}
                            />
                            <div
                                className="w-5 h-5 rounded-full border border-border-custom"
                                style={{ background: template.primaryColor }}
                                title={template.primaryColor}
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-sm">{template.name}</span>
                                <code className="text-xs text-text-muted bg-foreground/5 px-1.5 py-0.5 rounded">{template.slug}</code>
                                <span className="text-xs text-text-muted">{template.layout}</span>
                                {template.isDefault && <span className="text-xs bg-accent/10 text-accent px-1.5 py-0.5 rounded">default</span>}
                                {!template.isPublished && <span className="text-xs bg-foreground/10 text-text-muted px-1.5 py-0.5 rounded">hidden</span>}
                            </div>
                            {template.description && <p className="text-xs text-text-muted mt-0.5 truncate">{template.description}</p>}
                        </div>
                        <div className="flex gap-1 shrink-0">
                            <button
                                type="button"
                                onClick={() => openEdit(template)}
                                className="p-2 rounded-lg text-text-muted hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                                title="Edit"
                            >
                                <Pencil size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setPendingDeleteId(template.id)}
                                className="p-2 rounded-lg text-text-muted hover:text-red-500 hover:bg-red-500/5 transition-colors cursor-pointer"
                                title="Delete"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <ConfirmDialog
                isOpen={pendingDeleteId !== null}
                onOpenChange={(open) => {
                    if (!open) setPendingDeleteId(null);
                }}
                title="Delete template?"
                description="This will remove the resume template from the public builder. This action cannot be undone."
                confirmLabel="Delete Template"
                onConfirm={confirmDelete}
            />
        </CMSPageLayout>
    );
}

function TemplateField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">{label}</label>
            {children}
        </div>
    );
}

function TemplateInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2 rounded-md bg-background border border-border-custom text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
        />
    );
}
