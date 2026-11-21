"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { Plus, Trash2, X } from "lucide-react";
import { saveHero } from "../actions";

export default function HeroClient({ initialData }: { initialData: UnifiedPortfolioData }) {
  const [form, setForm] = useState({
    eyebrow: initialData.hero.eyebrow,
    experienceBadge: initialData.hero.experienceBadge || "1+ Years Experience",
    intro: initialData.hero.intro,
    primaryCtaLabel: initialData.hero.primaryCta.label,
    primaryCtaUrl: initialData.hero.primaryCta.url,
    secondaryCtaLabel: initialData.hero.secondaryCta.label,
    secondaryCtaUrl: initialData.hero.secondaryCta.url,
  });

  const [roles, setRoles] = useState<string[]>(
    initialData.hero.roles?.length
      ? initialData.hero.roles
      : ["Software Engineer", "React Developer", "React Native Developer"]
  );
  const [newRole, setNewRole] = useState("");

  const [stats, setStats] = useState(
    initialData.hero.stats?.length
      ? initialData.hero.stats
      : [
          { value: "6+", label: "Projects" },
          { value: "1+", label: "Years Exp." },
          { value: "15+", label: "Technologies" },
          { value: "∞", label: "Curiosity" },
        ]
  );

  const handleChange = (field: string, val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }));

  const addRole = () => {
    const t = newRole.trim();
    if (!t || roles.includes(t)) return;
    setRoles([...roles, t]);
    setNewRole("");
  };

  const addStat = () => setStats([...stats, { value: "0", label: "New Metric" }]);

  const handleSave = async () => {
    await saveHero({ ...form, roles, stats });
  };

  return (
    <CMSPageLayout
      eyebrow="Hero Section"
      title="Hero Content"
      description="First-impression content — cycling roles, intro pitch, action buttons, and key metrics."
      onAction={handleSave}
    >
      {/* ── Badges & Intro ── */}
      <CMSCard
        title="Intro Badges"
        description="Small labels displayed above the name in the hero — eyebrow text and experience badge."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField
            label="Eyebrow Text"
            value={form.eyebrow}
            hint='Introductory line above the name (e.g. "Hello, I am")'
            onChange={(e) => handleChange("eyebrow", e.target.value)}
          />
          <FormField
            label="Experience Badge"
            value={form.experienceBadge}
            hint='Shown as a pill badge (e.g. "2+ Years Experience")'
            onChange={(e) => handleChange("experienceBadge", e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Cycling Roles ── */}
      <CMSCard
        title="Cycling Highlight Roles"
        description="Roles that cycle in the typewriter animation next to the name."
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {roles.map((role, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border-custom text-xs font-mono text-foreground"
              >
                {role}
                <button
                  type="button"
                  onClick={() => setRoles(roles.filter((_, i) => i !== idx))}
                  className="text-text-muted hover:text-red-500 transition-colors cursor-pointer"
                  title="Remove role"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="Add role (e.g. Next.js Developer)..."
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addRole();
                }
              }}
              className="flex-1 px-3 py-2 text-xs rounded-lg bg-surface border border-border-custom text-foreground focus:outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={addRole}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
            >
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
      </CMSCard>

      {/* ── Intro Pitch ── */}
      <CMSCard
        title="Intro Pitch"
        description="The main descriptive paragraph shown beneath the name and role."
      >
        <TiptapEditor
          label="Hero Intro"
          value={form.intro}
          onChange={(html) => handleChange("intro", html)}
          placeholder="Introduce yourself, key strengths, and what drives you..."
          hint="Supports bold, italic, lists, and inline links"
          minHeight="min-h-[120px]"
        />
      </CMSCard>

      {/* ── CTAs ── */}
      <CMSCard
        title="Call-to-Action Buttons"
        description="Two CTA buttons displayed in the hero — primary (filled) and secondary (outline)."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField
            label="Primary CTA Label"
            value={form.primaryCtaLabel}
            onChange={(e) => handleChange("primaryCtaLabel", e.target.value)}
          />
          <FormField
            label="Primary CTA URL"
            value={form.primaryCtaUrl}
            hint="Anchor or path, e.g. #projects"
            onChange={(e) => handleChange("primaryCtaUrl", e.target.value)}
          />
          <FormField
            label="Secondary CTA Label"
            value={form.secondaryCtaLabel}
            onChange={(e) => handleChange("secondaryCtaLabel", e.target.value)}
          />
          <FormField
            label="Secondary CTA URL"
            value={form.secondaryCtaUrl}
            hint="File path or URL, e.g. /Resume.pdf"
            onChange={(e) => handleChange("secondaryCtaUrl", e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Stats Strip ── */}
      <CMSCard
        title="Stats Strip"
        description="Key metrics shown below the hero content — displayed in a grid of numbered cards."
        action={
          <button
            type="button"
            onClick={addStat}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent-soft text-accent border border-accent/20 text-xs font-semibold hover:bg-accent hover:text-text-inverse transition-colors cursor-pointer"
          >
            <Plus size={12} /> Add Metric
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="p-3 bg-surface border border-border-custom rounded-lg space-y-2 relative"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-text-muted">#{idx + 1}</span>
                {stats.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setStats(stats.filter((_, i) => i !== idx))}
                    className="text-text-muted hover:text-red-500 transition-colors p-1 cursor-pointer"
                    title="Remove metric"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Value (e.g. 6+)"
                value={stat.value}
                onChange={(e) => {
                  const updated = [...stats];
                  updated[idx] = { ...updated[idx], value: e.target.value };
                  setStats(updated);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-bold font-mono rounded bg-background border border-border-custom text-accent focus:outline-none focus:border-accent"
              />
              <input
                type="text"
                placeholder="Label (e.g. Projects)"
                value={stat.label}
                onChange={(e) => {
                  const updated = [...stats];
                  updated[idx] = { ...updated[idx], label: e.target.value };
                  setStats(updated);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-medium rounded bg-background border border-border-custom text-foreground focus:outline-none focus:border-accent"
              />
            </div>
          ))}
        </div>
      </CMSCard>
    </CMSPageLayout>
  );
}
