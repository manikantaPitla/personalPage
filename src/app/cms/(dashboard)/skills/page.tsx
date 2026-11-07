"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import type { SkillGroup } from "@/types/portfolio";
import { Plus, X, Trash2, Wrench, Check } from "lucide-react";

export default function SkillsPage() {
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>(PORTFOLIO_DATA.skills);
  const [newSkillInputs, setNewSkillInputs] = useState<Record<number, string>>({});
  const [newCategoryName, setNewCategoryName] = useState("");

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

  const addSkill = (groupIndex: number) => {
    const text = (newSkillInputs[groupIndex] || "").trim();
    if (!text) return;

    setSkillGroups((prev) => {
      const copy = [...prev];
      if (!copy[groupIndex].skills.includes(text)) {
        copy[groupIndex] = {
          ...copy[groupIndex],
          skills: [...copy[groupIndex].skills, text],
        };
      }
      return copy;
    });

    setNewSkillInputs((prev) => ({ ...prev, [groupIndex]: "" }));
  };

  const addCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    setSkillGroups([...skillGroups, { title: name, skills: [] }]);
    setNewCategoryName("");
  };

  const removeCategory = (idx: number) => {
    setSkillGroups(skillGroups.filter((_, i) => i !== idx));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-border-custom mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-px w-5 bg-accent flex-shrink-0" />
            <span className="font-mono text-accent text-[11px] font-semibold tracking-widest uppercase">
              Technical Stack
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Skills Management
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
            Organize and manage your technical abilities into categorical groupings.
          </p>
        </div>
      </div>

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
                onClick={() => removeCategory(gIdx)}
                className="p-1.5 text-text-muted hover:text-red-500 transition-colors"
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
                    className="text-text-muted hover:text-red-500 transition-colors ml-0.5"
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
                onChange={(e) =>
                  setNewSkillInputs((prev) => ({ ...prev, [gIdx]: e.target.value }))
                }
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
    </div>
  );
}
