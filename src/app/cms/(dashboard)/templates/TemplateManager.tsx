"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Check, X, ExternalLink } from "lucide-react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import { createResumeTemplate, updateResumeTemplate, deleteResumeTemplate } from "../actions";
import { toast } from "sonner";

type TemplateRow = {
    id: number;
    name: string;
    slug: string;
    description: string;
    layout: string;
    fontHeading: string;
    fontBody: string;
    primaryColor: string;
    accentColor: string;
    isDefault: boolean;
    isPublished: boolean;
    sortOrder: number;
    createdAt?: Date;
    updatedAt?: Date;
};

const LAYOUTS = ["single-column", "two-column"] as const;

const EMPTY_FORM = {
    name: "",
    slug: "",
    description: "",
    layout: "single-column" as string,
    fontHeading: "Inter",
    fontBody: "Inter",
    primaryColor: "#111827",
    accentColor: "#2563eb",
    isDefault: false,
    isPublished: true,
    sortOrder: 0,
};

export default function TemplateManager({ initial }: { initial: TemplateRow[] }) {
    const [templates, setTemplates] = useState<TemplateRow[]>(initial);
    const [editing, setEditing] = useState<number | "new" | null>(null);
    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [isPending, startTransition] = useTransition();

    function openNew() {
        setForm({ ...EMPTY_FORM });
        setEditing("new");
    }

    function openEdit(t: TemplateRow) {
        setForm({
            name: t.name,
            slug: t.slug,
            description: t.description,
            layout: (t.layout === "two-column" ? "two-column" : "single-column") as "single-column" | "two-column",
            fontHeading: t.fontHeading,
            fontBody: t.fontBody,
            primaryColor: t.primaryColor,
            accentColor: t.accentColor,
            isDefault: t.isDefault,
            isPublished: t.isPublished,
            sortOrder: t.sortOrder,
        });
        setEditing(t.id);
    }

    function cancelEdit() {
        setEditing(null);
    }

    function handleSave() {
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
    }

    function handleDelete(id: number) {
        if (!confirm("Delete this template? This cannot be undone.")) return;
        startTransition(async () => {
            try {
                await deleteResumeTemplate(id);
                setTemplates((prev) => prev.filter((t) => t.id !== id));
                toast.success("Template deleted");
            } catch {
                toast.error("Failed to delete template");
            }
        });
    }

    const f = (key: keyof typeof form, val: string | boolean | number) => setForm((prev) => ({ ...prev, [key]: val }));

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
            hideDefaultAction
            actions={
                <button
                    onClick={openNew}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors cursor-pointer shrink-0"
                >
                    <Plus size={15} /> New Template
                </button>
            }
        >
            {/* New / Edit form */}
            {editing !== null && (
                <div className="border border-border-custom rounded-xl p-5 bg-surface space-y-4">
                    <h2 className="text-sm font-semibold">{editing === "new" ? "New Template" : "Edit Template"}</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Name">
                            <Input value={form.name} onChange={(v) => f("name", v)} placeholder="Modern" />
                        </Field>
                        <Field label="Slug (unique, lowercase)">
                            <Input value={form.slug} onChange={(v) => f("slug", v.toLowerCase().replace(/\s+/g, "-"))} placeholder="modern" />
                        </Field>
                    </div>
                    <Field label="Description">
                        <Input value={form.description} onChange={(v) => f("description", v)} placeholder="Short description shown to users" />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Layout">
                            <select
                                value={form.layout}
                                onChange={(e) => f("layout", e.target.value)}
                                className="w-full px-3 py-2 rounded-md bg-background border border-border-custom text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                            >
                                {LAYOUTS.map((l) => (
                                    <option key={l} value={l}>
                                        {l}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Sort Order">
                            <Input value={String(form.sortOrder)} onChange={(v) => f("sortOrder", Number(v) || 0)} placeholder="0" />
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Font Heading">
                            <Input value={form.fontHeading} onChange={(v) => f("fontHeading", v)} placeholder="Inter" />
                        </Field>
                        <Field label="Font Body">
                            <Input value={form.fontBody} onChange={(v) => f("fontBody", v)} placeholder="Inter" />
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Primary Color">
                            <div className="flex gap-2 items-center">
                                <input
                                    type="color"
                                    value={form.primaryColor}
                                    onChange={(e) => f("primaryColor", e.target.value)}
                                    className="w-9 h-9 rounded border border-border-custom cursor-pointer"
                                />
                                <Input value={form.primaryColor} onChange={(v) => f("primaryColor", v)} placeholder="#111827" />
                            </div>
                        </Field>
                        <Field label="Accent Color">
                            <div className="flex gap-2 items-center">
                                <input
                                    type="color"
                                    value={form.accentColor}
                                    onChange={(e) => f("accentColor", e.target.value)}
                                    className="w-9 h-9 rounded border border-border-custom cursor-pointer"
                                />
                                <Input value={form.accentColor} onChange={(v) => f("accentColor", v)} placeholder="#2563eb" />
                            </div>
                        </Field>
                    </div>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isPublished}
                                onChange={(e) => f("isPublished", e.target.checked)}
                                className="rounded accent-accent"
                            />
                            Published
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.isDefault}
                                onChange={(e) => f("isDefault", e.target.checked)}
                                className="rounded accent-accent"
                            />
                            Default template
                        </label>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={handleSave}
                            disabled={isPending}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 cursor-pointer transition-colors"
                        >
                            <Check size={14} /> {isPending ? "Saving..." : "Save"}
                        </button>
                        <button
                            onClick={cancelEdit}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-custom text-sm text-text-muted hover:text-foreground cursor-pointer transition-colors"
                        >
                            <X size={14} /> Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Template list */}
            <div className="space-y-3">
                {templates.length === 0 && (
                    <p className="text-sm text-text-muted text-center py-10">No templates yet. Click &quot;New Template&quot; to add one.</p>
                )}
                {templates.map((t) => (
                    <div key={t.id} className="flex items-center gap-4 border border-border-custom rounded-xl px-4 py-3 bg-surface">
                        <div className="flex gap-2 items-center shrink-0">
                            <div className="w-5 h-5 rounded-full border border-border-custom" style={{ background: t.accentColor }} title={t.accentColor} />
                            <div className="w-5 h-5 rounded-full border border-border-custom" style={{ background: t.primaryColor }} title={t.primaryColor} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-sm">{t.name}</span>
                                <code className="text-xs text-text-muted bg-foreground/5 px-1.5 py-0.5 rounded">{t.slug}</code>
                                <span className="text-xs text-text-muted">{t.layout}</span>
                                {t.isDefault && <span className="text-xs bg-accent/10 text-accent px-1.5 py-0.5 rounded">default</span>}
                                {!t.isPublished && <span className="text-xs bg-foreground/10 text-text-muted px-1.5 py-0.5 rounded">hidden</span>}
                            </div>
                            {t.description && <p className="text-xs text-text-muted mt-0.5 truncate">{t.description}</p>}
                        </div>
                        <div className="flex gap-1 shrink-0">
                            <button
                                onClick={() => openEdit(t)}
                                className="p-2 rounded-lg text-text-muted hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                                title="Edit"
                            >
                                <Pencil size={14} />
                            </button>
                            <button
                                onClick={() => handleDelete(t.id)}
                                className="p-2 rounded-lg text-text-muted hover:text-red-500 hover:bg-red-500/5 transition-colors cursor-pointer"
                                title="Delete"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </CMSPageLayout>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">{label}</label>
            {children}
        </div>
    );
}

function Input({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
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
