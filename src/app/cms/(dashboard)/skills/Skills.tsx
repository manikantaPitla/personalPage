"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import type { SkillGroup } from "@/types/portfolio";
import { Plus, X } from "lucide-react";
import CollectionItemActions from "@/components/cms/CollectionItemActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "sonner";
import { saveSkillsList } from "../actions";

export default function Skills({ initialGroups }: { initialGroups: SkillGroup[] }) {
    const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(initialGroups);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
    const [newSkillInputs, setNewSkillInputs] = useState<Record<number, string>>({});

    const handleSave = async () => {
        await saveSkillsList(skillGroups);
    };

    const addCategory = () => {
        const newGroup: SkillGroup = {
            title: "New Category",
            skills: [],
        };
        const newIndex = skillGroups.length;
        setSkillGroups([...skillGroups, newGroup]);
        setEditingIndex(newIndex);
    };

    const removeCategory = (idx: number) => {
        setSkillGroups(skillGroups.filter((_, i) => i !== idx));
        if (editingIndex === idx) setEditingIndex(null);
        else if (editingIndex !== null && editingIndex > idx) setEditingIndex(editingIndex - 1);
    };

    const moveGroup = (from: number, to: number) => {
        if (to < 0 || to >= skillGroups.length) return;
        const copy = [...skillGroups];
        const [moved] = copy.splice(from, 1);
        copy.splice(to, 0, moved);
        setSkillGroups(copy);
        if (editingIndex === from) setEditingIndex(to);
    };

    const duplicateGroup = (idx: number) => {
        const orig = skillGroups[idx];
        const dupe: SkillGroup = {
            title: `${orig.title} (Copy)`,
            skills: [...orig.skills],
        };
        const copy = [...skillGroups];
        copy.splice(idx + 1, 0, dupe);
        setSkillGroups(copy);
        setEditingIndex(idx + 1);
    };

    const handleTitleChange = (idx: number, val: string) => {
        setSkillGroups((prev) => {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], title: val };
            return copy;
        });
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
            onAction={handleSave}
            actions={
                <button
                    type="button"
                    onClick={addCategory}
                    className="inline-flex items-center gap-1.5 border border-border-custom bg-surface hover:bg-surface/80 text-foreground font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all cursor-pointer"
                >
                    <Plus size={15} /> Add Category
                </button>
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
                                    onMoveUp={() => moveGroup(idx, idx - 1)}
                                    onMoveDown={() => moveGroup(idx, idx + 1)}
                                    onDuplicate={() => duplicateGroup(idx)}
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
                        removeCategory(deleteIndex);
                        setDeleteIndex(null);
                    }
                }}
            />
        </CMSPageLayout>
    );
}
