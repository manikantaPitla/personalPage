"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RichText from "@/components/ui/RichText";
import type { EducationItem } from "@/types/portfolio";
import { Plus } from "lucide-react";
import CollectionItemActions from "@/components/cms/CollectionItemActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "sonner";
import { saveEducationList } from "../actions";

export default function Education({ initialItems }: { initialItems: EducationItem[] }) {
    const [items, setItems] = useState<EducationItem[]>(initialItems);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

    const handleSave = async () => {
        await saveEducationList(items);
    };

    const handleFieldChange = <K extends keyof EducationItem>(idx: number, field: K, val: EducationItem[K]) => {
        setItems((prev) => {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], [field]: val };
            return copy;
        });
    };

    const addItem = () => {
        const newItem: EducationItem = {
            year: "2024 – 2026",
            title: "Degree / Certification Title",
            institution: "Institution / University Name",
            description: "<ul><li>Core coursework, specialization, or key milestones</li></ul>",
            isHidden: false,
        };
        setItems([newItem, ...items]);
        setEditingIndex(0);
        toast.success("New academic credential added");
    };

    const removeItem = (idx: number) => {
        const title = items[idx]?.title;
        setItems(items.filter((_, i) => i !== idx));
        if (editingIndex === idx) setEditingIndex(null);
        toast.info(`Removed "${title}". Click Save Changes to publish.`);
    };

    const duplicateItem = (idx: number) => {
        const item = items[idx];
        const copy: EducationItem = {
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
            eyebrow="Education"
            title="Education & Training"
            description="Academic degrees, certifications, and training."
            onAction={handleSave}
            actions={
                <button
                    type="button"
                    onClick={addItem}
                    className="inline-flex items-center gap-1.5 border border-border-custom bg-surface hover:bg-surface/80 text-foreground font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all cursor-pointer"
                >
                    <Plus size={15} /> Add Education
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
                            title={`${item.title} — ${item.institution}`}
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
                                            label="Degree / Certificate"
                                            value={item.title}
                                            onChange={(e) => handleFieldChange(idx, "title", e.target.value)}
                                        />
                                        <FormField
                                            label="Institution / University"
                                            value={item.institution}
                                            onChange={(e) => handleFieldChange(idx, "institution", e.target.value)}
                                        />
                                        <FormField label="Year Range" value={item.year} onChange={(e) => handleFieldChange(idx, "year", e.target.value)} />
                                    </div>

                                    <TiptapEditor
                                        label="Accomplishments & Highlights"
                                        value={item.description || ""}
                                        onChange={(html) => handleFieldChange(idx, "description", html)}
                                        placeholder="Key courses, GPA/honors, specialized projects, or leadership roles..."
                                        minHeight="min-h-[120px]"
                                    />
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
                description="This will remove this academic credential. Remember to click Save Changes to persist."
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
