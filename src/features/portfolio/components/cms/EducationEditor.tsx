"use client";

import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RichText from "@/components/ui/RichText";
import { Button } from "@/components/ui/Button";
import type { EducationItem } from "../../types";
import { Plus } from "lucide-react";
import CollectionItemActions from "@/components/cms/CollectionItemActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useEditableList } from "@/hooks/useEditableList";
import { toast } from "sonner";
import { saveEducationList } from "../../actions/portfolio.actions";

export default function Education({ initialItems }: { initialItems: EducationItem[] }) {
    const { items, editingIndex, setEditingIndex, deleteIndex, setDeleteIndex, updateField, addItem, removeItem, duplicateItem, moveItem, isDirty, markSaved } =
        useEditableList<EducationItem>(initialItems);

    const handleSave = async () => {
        await saveEducationList(items);
        markSaved(items);
    };

    const handleAddEducation = () => {
        addItem({
            year: "2024 – 2026",
            title: "Degree / Certification Title",
            institution: "Institution / University Name",
            description: "<ul><li>Core coursework, specialization, or key milestones</li></ul>",
            isHidden: false,
        });
        toast.success("New academic credential added");
    };

    const handleRemoveEducation = (idx: number) => {
        const title = items[idx]?.title;
        removeItem(idx);
        toast.info(`Removed "${title}". Click Save Changes to publish.`);
    };

    const handleDuplicateEducation = (idx: number) => {
        const title = items[idx]?.title;
        duplicateItem(idx, (item) => ({ ...item, title: `${item.title} (Copy)` }));
        toast.success(`Duplicated "${title}"`);
    };

    return (
        <CMSPageLayout
            eyebrow="Education"
            title="Education & Training"
            description="Academic degrees, certifications, and training."
            hasChanges={isDirty}
            onSave={handleSave}
            extraActions={
                <Button variant="secondary" size="lg" onClick={handleAddEducation}>
                    <Plus size={15} /> Add Education
                </Button>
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
                                    onToggleHidden={(val) => updateField(idx, "isHidden", !val)}
                                    canMoveUp={idx > 0}
                                    canMoveDown={idx < items.length - 1}
                                    onMoveUp={() => moveItem(idx, idx - 1)}
                                    onMoveDown={() => moveItem(idx, idx + 1)}
                                    onDuplicate={() => handleDuplicateEducation(idx)}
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
                                            onChange={(e) => updateField(idx, "title", e.target.value)}
                                        />
                                        <FormField
                                            label="Institution / University"
                                            value={item.institution}
                                            onChange={(e) => updateField(idx, "institution", e.target.value)}
                                        />
                                        <FormField label="Year Range" value={item.year} onChange={(e) => updateField(idx, "year", e.target.value)} />
                                    </div>

                                    <TiptapEditor
                                        label="Accomplishments & Highlights"
                                        value={item.description || ""}
                                        onChange={(html) => updateField(idx, "description", html)}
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
                        handleRemoveEducation(deleteIndex);
                        setDeleteIndex(null);
                    }
                }}
            />
        </CMSPageLayout>
    );
}
