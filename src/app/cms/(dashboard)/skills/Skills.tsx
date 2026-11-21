"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import type { SkillGroup } from "@/types/portfolio";
import { Plus, X, Trash2, Check, Sparkles } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "sonner";
import { saveSkillsList } from "../actions";

export default function Skills({ initialGroups }: { initialGroups: SkillGroup[] }) {
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(initialGroups);
  const [newSkillInputs, setNewSkillInputs] = useState<Record<number, string>>({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [deleteCategoryIndex, setDeleteCategoryIndex] = useState<number | null>(null);

  const handleSave = async () => {
    await saveSkillsList(skillGroups);
  };

  const removeSkill = (groupIndex: number, skillIndex: number) => {
    const skillName = skillGroups[groupIndex]?.skills[skillIndex];
    setSkillGroups((prev) => {
      const copy = [...prev];
      copy[groupIndex] = {
        ...copy[groupIndex],
        skills: copy[groupIndex].skills.filter((_, i) => i !== skillIndex),
      };
      return copy;
    });
    if (skillName) {
      toast.info(`Removed "${skillName}"`);
    }
  };

  const addSkill = (groupIndex: number) => {
    const text = (newSkillInputs[groupIndex] || "").trim();
    if (!text) return;

    if (skillGroups[groupIndex].skills.includes(text)) {
      toast.error(`"${text}" already exists in ${skillGroups[groupIndex].title}`);
      return;
    }

    setSkillGroups((prev) => {
      const copy = [...prev];
      copy[groupIndex] = {
        ...copy[groupIndex],
        skills: [...copy[groupIndex].skills, text],
      };
      return copy;
    });

    setNewSkillInputs((prev) => ({ ...prev, [groupIndex]: "" }));
    toast.success(`Added "${text}"`);
  };

  const addCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    setSkillGroups([...skillGroups, { title: name, skills: [] }]);
    setNewCategoryName("");
    toast.success(`Created "${name}" category`);
  };

  const removeCategory = (idx: number) => {
    const title = skillGroups[idx]?.title;
    setSkillGroups(skillGroups.filter((_, i) => i !== idx));
    toast.info(`Removed category "${title}". Click Save Changes to publish.`);
  };

  return (
    <CMSPageLayout
      eyebrow="Technical Stack"
      title="Skills Management"
      description="Organize and manage your technical abilities into categorical groupings."
      onAction={handleSave}
    >
      {/* ── Category Cards ── */}
      <div className="space-y-6">
        {skillGroups.map((group, gIdx) => (
          <CMSCard
            key={gIdx}
            title={group.title}
            description={`${group.skills.length} skills listed`}
            action={
              <button
                type="button"
                onClick={() => setDeleteCategoryIndex(gIdx)}
                className="p-1.5 text-text-muted hover:text-red-500 transition-colors cursor-pointer"
                title="Delete category"
              >
                <Trash2 size={16} />
              </button>
            }
          >
            {/* Chips */}
            <div className="flex flex-wrap gap-2 mb-6">
              {group.skills.map((skill, sIdx) => (
                <span
                  key={sIdx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-background border border-border-custom text-foreground text-xs font-mono font-medium group hover:border-accent/40 transition-colors"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(gIdx, sIdx)}
                    className="text-text-muted hover:text-red-500 transition-colors ml-0.5 cursor-pointer"
                    title={`Remove ${skill}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>

            {/* Quick Add */}
            <div className="flex items-center gap-2 max-w-md pt-3 border-t border-border-custom">
              <input
                type="text"
                placeholder={`Add skill to ${group.title}...`}
                value={newSkillInputs[gIdx] || ""}
                onChange={(e) => setNewSkillInputs((prev) => ({ ...prev, [gIdx]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill(gIdx);
                  }
                }}
                className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent text-sm"
              />
              <button
                type="button"
                onClick={() => addSkill(gIdx)}
                className="inline-flex items-center gap-1 bg-accent hover:bg-accent-hover text-text-inverse text-xs font-semibold px-3 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                <Plus size={14} /> Add
              </button>
            </div>
          </CMSCard>
        ))}
      </div>

      {/* ── Add New Category ── */}
      <CMSCard
        title="Add New Category"
        description="Create a new classification header (e.g. 'DevOps & Infrastructure' or 'Testing')"
      >
        <div className="flex items-center gap-3 max-w-md">
          <input
            type="text"
            placeholder="Category name..."
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCategory();
              }
            }}
            className="flex-1 bg-surface border border-border-custom rounded-lg px-3.5 py-2.5 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent text-sm"
          />
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={14} /> Create
          </button>
        </div>
      </CMSCard>

      <ConfirmDialog
        isOpen={deleteCategoryIndex !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteCategoryIndex(null);
        }}
        title={
          deleteCategoryIndex !== null
            ? `Delete "${skillGroups[deleteCategoryIndex]?.title}" category?`
            : "Delete category?"
        }
        description="This will delete this category and all its skills. Remember to click Save Changes to sync with the database."
        onConfirm={() => {
          if (deleteCategoryIndex !== null) {
            removeCategory(deleteCategoryIndex);
            setDeleteCategoryIndex(null);
          }
        }}
      />
    </CMSPageLayout>
  );
}
