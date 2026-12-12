"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import { Button } from "@/components/ui/Button";
import type { SkillGroup } from "../../types";
import { Plus, X } from "lucide-react";
import CollectionItemActions from "@/components/cms/CollectionItemActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useEditableList } from "@/hooks/useEditableList";
import { saveSkillsList } from "../../actions/portfolio.actions";

export default function Skills({ initialGroups }: { initialGroups: SkillGroup[] }) {
    const {
        items: skillGroups,
        setItems: setSkillGroups,
        editingIndex,
        setEditingIndex,
        deleteIndex,
        setDeleteIndex,
        updateField,
        addItem,
        removeItem,
        duplicateItem,
        moveItem,
        isDirty,
        markSaved,
    } = useEditableList<SkillGroup>(initialGroups);
    const [newSkillInputs, setNewSkillInputs] = useState<Record<number, string>>({});

    const handleSave = async () => {
        await saveSkillsList(skillGroups);
        markSaved(skillGroups);
    };

    const addCategory = () => {
        addItem({ title: "New Category", skills: [] }, { position: "end" });
    };

    const handleDuplicateGroup = (idx: number) => {
        duplicateItem(idx, (orig) => ({ title: `${orig.title} (Copy)`, skills: [...orig.skills] }), true);
    };

    const handleTitleChange = (idx: number, val: string) => {
        updateField(idx, "title", val);
    };

    const removeSkill = (groupIndex: number, skillIndex: number) => {
        setSkillGroups((prev) => {
            const copy = [...prev];
            copy[groupIndex] = {
                ...copy[groupIndex],
                skills: copy[groupIndex].skills.filter((_, i) => i !== skillIndex),
            };
            return copy;
        });
    };

    const addSkill = (groupIndex: number, textToAdd?: string) => {
        const raw = (textToAdd !== undefined ? textToAdd : newSkillInputs[groupIndex] || "").trim();
        if (!raw) return;

        const parts = raw
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

        if (parts.length === 0) return;

        setSkillGroups((prev) => {
            const copy = [...prev];
            const existing = new Set(copy[groupIndex].skills);
            const toAdd: string[] = [];

            for (const item of parts) {
                if (!existing.has(item)) {
                    existing.add(item);
                    toAdd.push(item);
                }
            }

            if (toAdd.length === 0) return prev;

            copy[groupIndex] = {
                ...copy[groupIndex],
                skills: [...copy[groupIndex].skills, ...toAdd],
            };

            return copy;
        });

        setNewSkillInputs((prev) => ({ ...prev, [groupIndex]: "" }));
    };

    return (
        <CMSPageLayout
            eyebrow="Skills"
            title="Skills & Stack"
            description="Technical proficiencies and skill groups."
            hasChanges={isDirty}
            onSave={handleSave}
            extraActions={
                <Button variant="secondary" size="lg" onClick={addCategory}>
                    <Plus size={15} /> Add Category
                </Button>
            }
        >
            <div className="space-y-6">
                {skillGroups.map((group, idx) => {
                    const isExpanded = editingIndex === idx;

                    return (
                        <CMSCard
                            key={idx}
                            title={group.title}
                            description={`${group.skills.length} skills`}
                            action={
                                <CollectionItemActions
                                    isExpanded={isExpanded}
                                    onToggleExpand={() => setEditingIndex(isExpanded ? null : idx)}
                                    canMoveUp={idx > 0}
                                    canMoveDown={idx < skillGroups.length - 1}
                                    onMoveUp={() => moveItem(idx, idx - 1)}
                                    onMoveDown={() => moveItem(idx, idx + 1)}
                                    onDuplicate={() => handleDuplicateGroup(idx)}
                                    onDelete={() => setDeleteIndex(idx)}
                                    deleteLabel="Delete"
                                />
                            }
                        >
                            {isExpanded ? (
                                <div className="space-y-4 pt-2">
                                    <FormField
                                        label="Category Name"
                                        value={group.title}
                                        placeholder="e.g. Front-end, Back-end"
                                        onChange={(e) => handleTitleChange(idx, e.target.value)}
                                    />

                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-foreground font-mono">Skills</label>

                                        <div className="flex flex-wrap gap-2 p-3 bg-background border border-border-custom rounded-lg min-h-[44px] content-start">
                                            {group.skills.map((skill, sIdx) => (
                                                <span
                                                    key={sIdx}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-surface border border-border-custom hover:border-accent/40 text-foreground text-xs font-mono font-medium transition-colors"
                                                >
                                                    <span>{skill}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSkill(idx, sIdx)}
                                                        className="text-text-muted hover:text-red-500 transition-colors p-0.5 rounded cursor-pointer"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 max-w-md pt-2">
                                        <input
                                            type="text"
                                            placeholder="Add skill..."
                                            value={newSkillInputs[idx] || ""}
                                            onChange={(e) => setNewSkillInputs((prev) => ({ ...prev, [idx]: e.target.value }))}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" || e.key === ",") {
                                                    e.preventDefault();
                                                    addSkill(idx);
                                                } else if (e.key === "Backspace" && !newSkillInputs[idx] && group.skills.length > 0) {
                                                    removeSkill(idx, group.skills.length - 1);
                                                }
                                            }}
                                            onPaste={(e) => {
                                                const pasteData = e.clipboardData.getData("text");
                                                if (pasteData.includes(",")) {
                                                    e.preventDefault();
                                                    addSkill(idx, pasteData);
                                                }
                                            }}
                                            className="flex-1 bg-background border border-border-custom rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => addSkill(idx)}
                                            className="inline-flex items-center gap-1 bg-accent hover:bg-accent-hover text-text-inverse text-xs font-semibold px-3.5 py-2.5 rounded-lg transition-colors cursor-pointer flex-shrink-0"
                                        >
                                            <Plus size={14} /> Add
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {group.skills.map((skill, sIdx) => (
                                        <span
                                            key={sIdx}
                                            className="inline-flex items-center px-2.5 py-1 rounded-md bg-background border border-border-custom text-foreground text-xs font-mono"
                                        >
                                            {skill}
                                        </span>
                                    ))}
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
                title={deleteIndex !== null ? `Delete "${skillGroups[deleteIndex]?.title}"?` : "Delete?"}
                description="This will remove this skill category. Remember to click Save Changes to persist."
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
