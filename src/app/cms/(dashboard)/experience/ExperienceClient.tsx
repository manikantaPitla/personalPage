"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RichText from "@/components/ui/RichText";
import type { ExperienceItem, ExperienceLink } from "@/types/portfolio";
import { Plus, Trash2, MoveUp, MoveDown } from "lucide-react";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import { saveExperienceList } from "../actions";

export default function ExperienceClient({ initialItems }: { initialItems: ExperienceItem[] }) {
  const [items, setItems] = useState<ExperienceItem[]>(initialItems);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleSave = async () => {
    await saveExperienceList(items);
  };

  const handleFieldChange = <K extends keyof ExperienceItem>(
    idx: number,
    field: K,
    val: ExperienceItem[K]
  ) => {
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
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
    if (editingIndex === idx) setEditingIndex(null);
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
      eyebrow="Career Timeline"
      title="Work Experience"
      description="Manage your organizational roles, employment tenure, and rich impact descriptions."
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
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx - 1)}
                    disabled={idx === 0}
                    className="p-1.5 text-text-muted hover:text-foreground disabled:opacity-30 disabled:hover:text-text-muted transition-colors cursor-pointer"
                    title="Move up"
                  >
                    <MoveUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx + 1)}
                    disabled={idx === items.length - 1}
                    className="p-1.5 text-text-muted hover:text-foreground disabled:opacity-30 disabled:hover:text-text-muted transition-colors cursor-pointer"
                    title="Move down"
                  >
                    <MoveDown size={15} />
                  </button>
                  <div
                    className="flex items-center gap-1.5 px-1"
                    title={!isHidden ? "Visible on public site" : "Hidden from public site"}
                  >
                    <span className="text-xs text-text-muted hidden sm:inline">
                      {!isHidden ? "Visible" : "Hidden"}
                    </span>
                    <ToggleSwitch
                      size="sm"
                      checked={!isHidden}
                      onChange={(val) => handleFieldChange(idx, "isHidden", !val)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingIndex(isExpanded ? null : idx)}
                    className="px-3 py-1 text-xs font-semibold rounded border border-border-custom hover:border-accent hover:text-accent transition-colors cursor-pointer"
                  >
                    {isExpanded ? "Collapse" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1.5 text-text-muted hover:text-red-500 transition-colors ml-1 cursor-pointer"
                    title="Delete entry"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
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
                    hint="Supports bold, italic, bullet points, ordered lists, and inline links"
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
                          const newLinks: ExperienceLink[] = [
                            ...(item.links || []),
                            { label: "", url: "" },
                          ];
                          handleFieldChange(idx, "links", newLinks);
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-accent hover:text-accent-hover border border-accent/20 bg-accent-soft px-2 py-1 rounded transition-colors cursor-pointer"
                      >
                        <Plus size={11} /> Add Link
                      </button>
                    </div>
                    {(item.links || []).length === 0 ? (
                      <p className="text-xs text-text-muted/60 italic">
                        No links attached. Use "Add Link" to add project URLs or certificates.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(item.links || []).map((link, lIdx) => (
                          <div
                            key={lIdx}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end"
                          >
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
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80" /> Hidden from
                      public site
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
    </CMSPageLayout>
  );
}
