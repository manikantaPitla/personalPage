"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RichText from "@/components/ui/RichText";
import type { ExperienceItem, ExperienceLink } from "@/types/portfolio";
import { Plus, Trash2, Link2 } from "lucide-react";
import CollectionItemActions from "@/components/cms/CollectionItemActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "sonner";
import { saveExperienceList } from "../actions";

export default function Experience({ initialItems }: { initialItems: ExperienceItem[] }) {
    const [items, setItems] = useState<ExperienceItem[]>(initialItems);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

    const handleSave = async () => {
        await saveExperienceList(items);
    };

    const handleFieldChange = <K extends keyof ExperienceItem>(idx: number, field: K, val: ExperienceItem[K]) => {
        setItems((prev) => {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], [field]: val };
            return copy;
        });
    };

    const addItem = () => {
        const newItem: ExperienceItem = {
            year: "2026 – Present",
            title: "New Role",
            organization: "Company Name",
            description: "<ul><li>Describe key accomplishments and impact here</li></ul>",
            links: [],
            isHidden: false,
        };
        setItems([newItem, ...items]);
        setEditingIndex(0);
        toast.success("New career tenure added");
    };

    const removeItem = (idx: number) => {
        const title = items[idx]?.title;
        setItems(items.filter((_, i) => i !== idx));
        if (editingIndex === idx) setEditingIndex(null);
        toast.info(`Removed "${title}". Click Save Changes to publish.`);
    };

    const duplicateItem = (idx: number) => {
        const item = items[idx];
        const copy: ExperienceItem = {
            ...item,
            title: `${item.title} (Copy)`,
        };
        const updated = [...items];
        updated.splice(idx + 1, 0, copy);
        setItems(updated);
        toast.success(`Duplicated "${item.title}"`);
    };

    const moveItem = (from: number, to: number) => {
        if (to < 0 || to >= items.length) return;
        const copy = [...items];
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        setItems(copy);
    };

    return (
        <CMSPageLayout
            eyebrow="Experience"
            title="Work Experience"
            description="Career timeline, roles, and work history."
            onAction={handleSave}
            actions={
                <button
                    type="button"
                    onClick={addItem}
                    className="inline-flex items-center gap-1.5 border border-border-custom bg-surface hover:bg-surface/80 text-foreground font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all cursor-pointer"
                >
                    <Plus size={15} /> Add Position
                </button>
            }
        >
            <div className="space-y-6">
                {items.map((item, idx) => {
                    const isExpanded = editingIndex === idx;
                    const isHidden = item.isHidden === true;

                    return (
                        <CMSCard
                            key={idx}
                            title={`${item.title} — ${item.organization}`}
                            description={item.year}
                            action={
                                <CollectionItemActions
                                    isExpanded={isExpanded}
                                    onToggleExpand={() => setEditingIndex(isExpanded ? null : idx)}
                                    isHidden={isHidden}
                                    onToggleHidden={(val) => handleFieldChange(idx, "isHidden", !val)}
                                    canMoveUp={idx > 0}
                                    canMoveDown={idx < items.length - 1}
                                    onMoveUp={() => moveItem(idx, idx - 1)}
                                    onMoveDown={() => moveItem(idx, idx + 1)}
                                    onDuplicate={() => duplicateItem(idx)}
                                    onDelete={() => setDeleteIndex(idx)}
                                />
                            }
                        >
                            {isExpanded ? (
                                <div className="space-y-4 pt-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <FormField
                                            label="Job Title / Role"
                                            value={item.title}
                                            onChange={(e) => handleFieldChange(idx, "title", e.target.value)}
                                        />
                                        <FormField
                                            label="Company / Organization"
                                            value={item.organization}
                                            onChange={(e) => handleFieldChange(idx, "organization", e.target.value)}
                                        />
                                        <FormField
                                            label="Date Range / Year"
                                            value={item.year}
                                            placeholder="e.g. Nov 2026 – Present"
                                            onChange={(e) => handleFieldChange(idx, "year", e.target.value)}
                                        />
                                    </div>

                                    <TiptapEditor
                                        label="Role Description & Impact"
                                        value={item.description || ""}
                                        onChange={(html) => handleFieldChange(idx, "description", html)}
                                        placeholder="Highlight core responsibilities, key achievements, and technical impact..."
                                        minHeight="min-h-[140px]"
                                    />

                                    <div className="pt-2 border-t border-border-custom">
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                                                Attached Links
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newLinks: ExperienceLink[] = [...(item.links || []), { label: "", url: "" }];
                                                    handleFieldChange(idx, "links", newLinks);
                                                }}
                                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-accent hover:text-accent-hover border border-accent/20 bg-accent-soft px-2 py-1 rounded transition-colors cursor-pointer"
                                            >
                                                <Plus size={11} /> Add Link
                                            </button>
                                        </div>
                                        {(item.links || []).length === 0 ? (
                                            <p className="text-xs text-text-muted/60 italic">
                                                No links attached. Use &quot;Add Link&quot; to add project URLs or certificates.
                                            </p>
                                        ) : (
                                            <div className="space-y-2">
                                                {(item.links || []).map((link, lIdx) => (
                                                    <div key={lIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end">
                                                        <FormField
                                                            label="Label"
                                                            value={link.label}
                                                            placeholder="e.g. Certificate, Project URL"
                                                            onChange={(e) => {
                                                                const newLinks = [...(item.links || [])];
                                                                newLinks[lIdx] = { ...newLinks[lIdx], label: e.target.value };
                                                                handleFieldChange(idx, "links", newLinks);
                                                            }}
                                                        />
                                                        <div className="flex gap-2 items-end">
                                                            <div className="flex-1">
                                                                <FormField
                                                                    label="URL"
                                                                    value={link.url}
                                                                    placeholder="https://"
                                                                    onChange={(e) => {
                                                                        const newLinks = [...(item.links || [])];
                                                                        newLinks[lIdx] = { ...newLinks[lIdx], url: e.target.value };
                                                                        handleFieldChange(idx, "links", newLinks);
                                                                    }}
                                                                />
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const newLinks = (item.links || []).filter((_, i) => i !== lIdx);
                                                                    handleFieldChange(idx, "links", newLinks);
                                                                }}
                                                                className="p-2 text-text-muted hover:text-red-500 transition-colors mb-0.5 cursor-pointer"
                                                                title="Remove link"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {isHidden && (
                                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-medium text-text-muted/70 bg-surface border border-border-custom rounded-md px-2 py-0.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80" /> Hidden from public site
                                        </span>
                                    )}
                                    {item.description && (
                                        <div className="text-sm text-text-muted leading-relaxed line-clamp-3">
                                            <RichText content={item.description} />
                                        </div>
                                    )}
                                    {(item.links || []).some((l) => l.label?.trim() || l.url?.trim()) && (
                                        <div className="flex flex-wrap items-center gap-2 pt-1">
                                            {(item.links || [])
                                                .filter((l) => l.label?.trim() || l.url?.trim())
                                                .map((link, lIdx) => (
                                                    <span
                                                        key={lIdx}
                                                        className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-foreground/[0.05] border border-border-custom text-text-muted"
                                                    >
                                                        <Link2 size={10} className="text-accent" />
                                                        {link.label || link.url}
                                                    </span>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </CMSCard>
                    );
                })}
            </div>

            <ConfirmDialog
                isOpen={deleteIndex !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleteIndex(null);
                }}
                title={deleteIndex !== null ? `Delete "${items[deleteIndex]?.title}"?` : "Delete entry?"}
                description="This will remove this career tenure record. Remember to click Save Changes to persist."
                onConfirm={() => {
                    if (deleteIndex !== null) {
                        removeItem(deleteIndex);
                        setDeleteIndex(null);
                    }
                }}
            />
        </CMSPageLayout>
    );
}
