"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import type { TimelineItem } from "@/types/portfolio";
import { Plus, Trash2, MoveUp, MoveDown, GraduationCap } from "lucide-react";

export default function EducationPage() {
  const [items, setItems] = useState<TimelineItem[]>(PORTFOLIO_DATA.education);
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
      year: "2024 – 2026",
      title: "Degree / Certification Title",
      subtitle: "Institution / University Name",
      bullets: ["Core coursework, specialization, or key milestones"],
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
              Academic History
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Education & Training
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
            Manage your degrees, certifications, bootcamps, and training programs.
          </p>
        </div>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all shadow-sm shadow-accent/15 hover:shadow-md cursor-pointer self-start sm:self-auto"
        >
          <Plus size={15} /> Add Education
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
                      label="Degree / Certification"
                      value={item.title}
                      onChange={(e) => handleFieldChange(idx, "title", e.target.value)}
                    />
                    <FormField
                      label="Institution / University"
                      value={item.subtitle}
                      onChange={(e) => handleFieldChange(idx, "subtitle", e.target.value)}
                    />
                    <FormField
                      label="Year Range"
                      value={item.year}
                      onChange={(e) => handleFieldChange(idx, "year", e.target.value)}
                    />
                  </div>

                  <FormField
                    as="textarea"
                    label="Accomplishments / Highlights (One per line)"
                    rows={4}
                    value={(item.bullets || []).join("\n")}
                    onChange={(e) => handleBulletsChange(idx, e.target.value)}
                  />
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
