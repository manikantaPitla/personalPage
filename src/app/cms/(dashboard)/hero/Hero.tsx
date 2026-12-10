"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RolesEditor from "@/components/cms/hero/RolesEditor";
import StatsEditor from "@/components/cms/hero/StatsEditor";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { saveHero } from "../actions";

export default function Hero({ initialData }: { initialData: UnifiedPortfolioData }) {
  const { hero } = initialData;
  const [form, setForm] = useState({
    eyebrow: hero.eyebrow,
    experienceBadge: hero.experienceBadge || "1+ Years Experience",
    intro: hero.intro,
    primaryCtaLabel: hero.primaryCta.label,
    primaryCtaUrl: hero.primaryCta.url,
    secondaryCtaLabel: hero.secondaryCta.label,
    secondaryCtaUrl: hero.secondaryCta.url,
  });
  const [roles, setRoles] = useState<string[]>(hero.roles || []);
  const [stats, setStats] = useState(hero.stats || []);

  const set = (field: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <CMSPageLayout
      title="Hero"
      description="The first thing visitors see: headline, roles, intro and metrics."
      onAction={async () => {
        await saveHero({ ...form, roles, stats });
      }}
    >
      <CMSCard title="Badges" description="Short labels shown above your name.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Tagline"
            value={form.eyebrow}
            onChange={(e) => set("eyebrow")(e.target.value)}
          />
          <FormField
            label="Experience badge"
            value={form.experienceBadge}
            onChange={(e) => set("experienceBadge")(e.target.value)}
          />
        </div>
      </CMSCard>

      <RolesEditor roles={roles} onChange={setRoles} />

      <CMSCard title="Introduction" description="A short bio shown beneath your name and roles.">
        <TiptapEditor
          label="Intro"
          value={form.intro}
          onChange={set("intro")}
          placeholder="Introduce yourself, your strengths and what drives you..."
          minHeight="min-h-[120px]"
        />
      </CMSCard>

      <CMSCard title="Buttons" description="Call-to-action buttons below the intro.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Primary button label"
            value={form.primaryCtaLabel}
            onChange={(e) => set("primaryCtaLabel")(e.target.value)}
          />
          <FormField
            label="Primary button URL"
            value={form.primaryCtaUrl}
            onChange={(e) => set("primaryCtaUrl")(e.target.value)}
          />
          <FormField
            label="Secondary button label"
            value={form.secondaryCtaLabel}
            onChange={(e) => set("secondaryCtaLabel")(e.target.value)}
          />
          <FormField
            label="Secondary button URL"
            hint="Leave blank to link to the resume from Profile."
            value={form.secondaryCtaUrl}
            onChange={(e) => set("secondaryCtaUrl")(e.target.value)}
          />
        </div>
      </CMSCard>

      <StatsEditor stats={stats} onChange={setStats} />
    </CMSPageLayout>
  );
}
