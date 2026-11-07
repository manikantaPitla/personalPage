"use client";

import { useState } from "react";
import CMSHeader from "@/components/cms/CMSHeader";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { User, Sparkles, FileText, Image as ImageIcon } from "lucide-react";

export default function ProfilePage() {
  const [data, setData] = useState({
    name: PORTFOLIO_DATA.name,
    shortName: PORTFOLIO_DATA.shortName,
    initials: PORTFOLIO_DATA.initials,
    role: PORTFOLIO_DATA.role,
    email: PORTFOLIO_DATA.email,
    location: PORTFOLIO_DATA.location,
    availability: PORTFOLIO_DATA.availability,
    responseTime: PORTFOLIO_DATA.responseTime,
    avatarUrl: PORTFOLIO_DATA.avatarUrl || "",
    heroEyebrow: PORTFOLIO_DATA.hero.eyebrow,
    heroHeadline: PORTFOLIO_DATA.hero.headline,
    heroIntro: PORTFOLIO_DATA.hero.intro,
    primaryCtaLabel: PORTFOLIO_DATA.hero.primaryCta.label,
    primaryCtaHref: PORTFOLIO_DATA.hero.primaryCta.href,
    secondaryCtaLabel: PORTFOLIO_DATA.hero.secondaryCta.label,
    secondaryCtaHref: PORTFOLIO_DATA.hero.secondaryCta.href,
    aboutHeading: PORTFOLIO_DATA.about.headingName,
    aboutLead: PORTFOLIO_DATA.about.lead,
    aboutBody: PORTFOLIO_DATA.about.body,
  });

  const handleChange = (field: string, val: string) => {
    setData((prev) => ({ ...prev, [field]: val }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <CMSHeader
        eyebrow="Profile & Bio"
        title="Personal Information"
        description="Update your personal details, Hero headline, and About narrative."
      />

      {/* ── Basic Info ── */}
      <CMSCard
        title="General Information"
        description="Core contact and identity attributes shown across the site."
        action={
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-accent-soft text-accent border border-accent/20">
            Public
          </span>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField
            label="Full Name"
            value={data.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />
          <FormField
            label="Short Name / Moniker"
            value={data.shortName}
            onChange={(e) => handleChange("shortName", e.target.value)}
          />
          <FormField
            label="Current Role / Title"
            value={data.role}
            onChange={(e) => handleChange("role", e.target.value)}
          />
          <FormField
            label="Location"
            value={data.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
          <FormField
            label="Primary Contact Email"
            type="email"
            value={data.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />
          <FormField
            label="Availability / Badge"
            value={data.availability}
            hint="Displayed in hero badge"
            onChange={(e) => handleChange("availability", e.target.value)}
          />
          <FormField
            label="Response Time"
            value={data.responseTime}
            onChange={(e) => handleChange("responseTime", e.target.value)}
          />
          <FormField
            label="Avatar / Portrait Image URL"
            value={data.avatarUrl}
            icon={<ImageIcon size={14} />}
            onChange={(e) => handleChange("avatarUrl", e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Hero Section ── */}
      <CMSCard
        title="Hero Section"
        description="Topmost viewport section featuring the typewriter effect and CTAs."
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField
              label="Hero Eyebrow"
              value={data.heroEyebrow}
              onChange={(e) => handleChange("heroEyebrow", e.target.value)}
            />
            <FormField
              label="Hero Headline"
              value={data.heroHeadline}
              onChange={(e) => handleChange("heroHeadline", e.target.value)}
            />
          </div>

          <FormField
            as="textarea"
            label="Hero Intro Pitch"
            rows={3}
            value={data.heroIntro}
            hint="Concise 2-3 sentence introduction"
            onChange={(e) => handleChange("heroIntro", e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-border-custom">
            <FormField
              label="Primary CTA Label"
              value={data.primaryCtaLabel}
              onChange={(e) => handleChange("primaryCtaLabel", e.target.value)}
            />
            <FormField
              label="Primary CTA Target (#anchor)"
              value={data.primaryCtaHref}
              onChange={(e) => handleChange("primaryCtaHref", e.target.value)}
            />
            <FormField
              label="Secondary CTA Label"
              value={data.secondaryCtaLabel}
              onChange={(e) => handleChange("secondaryCtaLabel", e.target.value)}
            />
            <FormField
              label="Secondary CTA Target (URL or #anchor)"
              value={data.secondaryCtaHref}
              onChange={(e) => handleChange("secondaryCtaHref", e.target.value)}
            />
          </div>
        </div>
      </CMSCard>

      {/* ── About Section ── */}
      <CMSCard
        title="About Section"
        description="Expanded background story, philosophy, and professional highlights."
      >
        <div className="space-y-5">
          <FormField
            label="About Heading Name"
            value={data.aboutHeading}
            hint="Used in 'Who is {Name}' heading"
            onChange={(e) => handleChange("aboutHeading", e.target.value)}
          />

          <FormField
            as="textarea"
            label="Lead Paragraph"
            rows={2}
            value={data.aboutLead}
            onChange={(e) => handleChange("aboutLead", e.target.value)}
          />

          <FormField
            as="textarea"
            label="Main Bio Paragraph"
            rows={4}
            value={data.aboutBody}
            onChange={(e) => handleChange("aboutBody", e.target.value)}
          />
        </div>
      </CMSCard>
    </div>
  );
}
