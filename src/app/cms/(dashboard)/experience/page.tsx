"use client";

import { useState } from "react";
import CMSHeader from "@/components/cms/CMSHeader";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import type { TimelineItem } from "@/types/portfolio";
import { Plus, Trash2, MoveUp, MoveDown, Briefcase, ExternalLink } from "lucide-react";

export default function ExperiencePage() {
  const [items, setItems] = useState<TimelineItem[]>(PORTFOLIO_DATA.experience);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleFieldChange = (idx: number, field: keyof TimelineItem, val: any) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const handleBulletsChange = (idx: number, text: string) => {
    const bullets = text.split("\n").filter((b) => b.trim().length > 0);
    handleFieldChange(idx, "bullets", bullets);
  };

  const addItem = () => {
    const newItem: TimelineItem = {
      year: "2026 – Present",
      title: "New Role",
      subtitle: "Company Name",
      bullets: ["Describe key accomplishments and impact here"],
      links: [],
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
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-border-custom mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-px w-5 bg-accent flex-shrink-0" />
            <span className="font-mono text-accent text-[11px] font-semibold tracking-widest uppercase">
              Career Timeline
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Work Experience
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
            Manage your company roles, employment dates, and impact bullets.
          </p>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all shadow-sm shadow-accent/15 hover:shadow-md cursor-pointer self-start sm:self-auto"
        >
          <Plus size={15} /> Add Position
        </button>
      </div>

      <div className="space-y-6">
        {items.map((item, idx) => {
          const isExpanded = editingIndex === idx;

          return (
            <CMSCard
              key={idx}
              title={`${item.title} — ${item.subtitle}`}
              description={item.year}
              action={
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx - 1)}
                    disabled={idx === 0}
                    className="p-1.5 text-text-muted hover:text-foreground disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
                    title="Move up"
                  >
                    <MoveUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, idx + 1)}
                    disabled={idx === items.length - 1}
                    className="p-1.5 text-text-muted hover:text-foreground disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
                    title="Move down"
                  >
                    <MoveDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingIndex(isExpanded ? null : idx)}
                    className="px-3 py-1 text-xs font-semibold rounded border border-border-custom hover:border-accent hover:text-accent transition-colors"
                  >
                    {isExpanded ? "Collapse" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1.5 text-text-muted hover:text-red-500 transition-colors ml-1"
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
                      label="Company / Subtitle"
                      value={item.subtitle}
                      onChange={(e) => handleFieldChange(idx, "subtitle", e.target.value)}
                    />
                    <FormField
                      label="Date Range / Year"
                      value={item.year}
                      placeholder="e.g. Nov 2026 – Present"
                      onChange={(e) => handleFieldChange(idx, "year", e.target.value)}
                    />
                  </div>

                  <FormField
                    as="textarea"
                    label="Bullet Points (One per line)"
                    rows={5}
                    value={(item.bullets || []).join("\n")}
                    hint="Each new line renders as a bullet point"
                    onChange={(e) => handleBulletsChange(idx, e.target.value)}
                  />

                  {item.links && item.links.length > 0 && (
                    <div className="pt-2 border-t border-border-custom">
                      <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-2">
                        Attached Links
                      </label>
                      <div className="space-y-2">
                        {item.links.map((link, lIdx) => (
                          <div key={lIdx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <FormField
                              label="Label"
                              value={link.label}
                              onChange={(e) => {
                                const newLinks = [...(item.links || [])];
                                newLinks[lIdx].label = e.target.value;
                                handleFieldChange(idx, "links", newLinks);
                              }}
                            />
                            <FormField
                              label="URL"
                              value={link.href}
                              onChange={(e) => {
                                const newLinks = [...(item.links || [])];
                                newLinks[lIdx].href = e.target.value;
                                handleFieldChange(idx, "links", newLinks);
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <ul className="space-y-1.5 text-sm text-text-muted">
                  {(item.bullets || []).map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0 mt-2" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CMSCard>
          );
        })}
      </div>
    </div>
  );
}
