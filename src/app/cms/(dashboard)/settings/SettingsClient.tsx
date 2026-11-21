"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData, SiteSectionsVisibility } from "@/types/portfolio";
import { Plus, Trash2, Globe, Compass, Palette, BarChart3, X } from "lucide-react";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import { saveSettings } from "../actions";

const SECTION_LABELS: Record<keyof SiteSectionsVisibility, string> = {
  about: "About",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  github: "GitHub",
  contact: "Contact",
};

const DEFAULT_BODY_FONTS = [
  "Space Grotesk",
  "Inter",
  "DM Sans",
  "Plus Jakarta Sans",
  "Outfit",
  "Poppins",
  "Roboto",
];

const DEFAULT_MONO_FONTS = [
  "DM Mono",
  "JetBrains Mono",
  "Fira Code",
  "IBM Plex Mono",
  "Space Mono",
];

export default function SettingsClient({ initialData }: { initialData: UnifiedPortfolioData }) {
  // Navigation
  const [navCtaLabel, setNavCtaLabel] = useState(initialData.config.navCtaLabel);

  // Socials
  const [socials, setSocials] = useState(initialData.socials);

  // SEO
  const [seoTitle, setSeoTitle] = useState(initialData.config.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initialData.config.seoDescription);

  // Section Visibilities
  const [showResumeButton, setShowResumeButton] = useState(initialData.config.showResumeButton);
  const [sections, setSections] = useState<SiteSectionsVisibility>({
    about: initialData.config.sections.about,
    experience: initialData.config.sections.experience,
    education: initialData.config.sections.education,
    skills: initialData.config.sections.skills,
    projects: initialData.config.sections.projects,
    github: initialData.config.sections.github,
    contact: initialData.config.sections.contact,
  });

  // Appearance
  const [accentColor, setAccentColor] = useState(initialData.config.appearance.accentColor);
  const [accentColorLight, setAccentColorLight] = useState(
    initialData.config.appearance.accentColorLight
  );
  const [defaultTheme, setDefaultTheme] = useState(initialData.config.appearance.defaultTheme);

  // Typography font lists (custom add / remove)
  const [availableBodyFonts, setAvailableBodyFonts] = useState<string[]>(() => {
    const list = [...DEFAULT_BODY_FONTS];
    if (
      initialData.config.appearance.fontBody &&
      !list.includes(initialData.config.appearance.fontBody)
    ) {
      list.unshift(initialData.config.appearance.fontBody);
    }
    return list;
  });
  const [selectedBodyFont, setSelectedBodyFont] = useState(initialData.config.appearance.fontBody);
  const [newBodyFont, setNewBodyFont] = useState("");

  const [availableMonoFonts, setAvailableMonoFonts] = useState<string[]>(() => {
    const list = [...DEFAULT_MONO_FONTS];
    if (
      initialData.config.appearance.fontMono &&
      !list.includes(initialData.config.appearance.fontMono)
    ) {
      list.unshift(initialData.config.appearance.fontMono);
    }
    return list;
  });
  const [selectedMonoFont, setSelectedMonoFont] = useState(initialData.config.appearance.fontMono);
  const [newMonoFont, setNewMonoFont] = useState("");

  // Analytics
  const [ga4MeasurementId, setGa4MeasurementId] = useState(
    initialData.config.analytics.ga4MeasurementId
  );
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    initialData.config.analytics.analyticsEnabled
  );

  const toggleSection = (key: keyof SiteSectionsVisibility) =>
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const addSocial = () => {
    setSocials([...socials, { label: "New Platform", url: "https://" }]);
  };

  const removeSocial = (idx: number) => {
    setSocials(socials.filter((_, i) => i !== idx));
  };

  const handleSocialChange = (idx: number, field: "label" | "url", val: string) => {
    const copy = [...socials];
    copy[idx] = { ...copy[idx], [field]: val };
    setSocials(copy);
  };

  const addCustomBodyFont = () => {
    const trimmed = newBodyFont.trim();
    if (!trimmed) return;
    if (!availableBodyFonts.includes(trimmed)) {
      setAvailableBodyFonts([trimmed, ...availableBodyFonts]);
    }
    setSelectedBodyFont(trimmed);
    setNewBodyFont("");
  };

  const removeBodyFont = (font: string) => {
    const remaining = availableBodyFonts.filter((f) => f !== font);
    setAvailableBodyFonts(remaining);
    if (selectedBodyFont === font && remaining.length > 0) {
      setSelectedBodyFont(remaining[0]);
    }
  };

  const addCustomMonoFont = () => {
    const trimmed = newMonoFont.trim();
    if (!trimmed) return;
    if (!availableMonoFonts.includes(trimmed)) {
      setAvailableMonoFonts([trimmed, ...availableMonoFonts]);
    }
    setSelectedMonoFont(trimmed);
    setNewMonoFont("");
  };

  const removeMonoFont = (font: string) => {
    const remaining = availableMonoFonts.filter((f) => f !== font);
    setAvailableMonoFonts(remaining);
    if (selectedMonoFont === font && remaining.length > 0) {
      setSelectedMonoFont(remaining[0]);
    }
  };

  const handleSave = async () => {
    await saveSettings({
      socials,
      navCtaLabel,
      seoTitle,
      seoDescription,
      showResumeButton,
      sections,
      appearance: {
        accentColor,
        accentColorLight,
        fontBody: selectedBodyFont,
        fontMono: selectedMonoFont,
        defaultTheme,
      },
      analytics: {
        ga4MeasurementId,
        analyticsEnabled,
      },
    });
  };

  return (
    <CMSPageLayout
      eyebrow="Configuration"
      title="Site Settings & Appearance"
      description="Manage visual theme tokens, typography, Google Analytics, page section visibility, social links, and SEO."
      onAction={handleSave}
    >
      {/* ── Appearance & Theme ── */}
      <CMSCard
        title="Appearance & Typography"
        description="Brand colors, default color mode, and primary body/monospace fonts."
        action={
          <span className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded bg-surface text-accent border border-border-custom">
            <Palette size={12} /> Theme
          </span>
        }
      >
        <div className="space-y-6">
          {/* Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                Dark Mode Accent
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 rounded border border-border-custom cursor-pointer bg-transparent p-0"
                />
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                Light Mode Accent
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColorLight}
                  onChange={(e) => setAccentColorLight(e.target.value)}
                  className="w-10 h-10 rounded border border-border-custom cursor-pointer bg-transparent p-0"
                />
                <input
                  type="text"
                  value={accentColorLight}
                  onChange={(e) => setAccentColorLight(e.target.value)}
                  className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                Default Color Mode
              </label>
              <div className="flex items-center gap-2 pt-1">
                {(["dark", "light"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDefaultTheme(mode)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                      defaultTheme === mode
                        ? "bg-accent text-text-inverse border-accent"
                        : "bg-surface border-border-custom text-text-muted hover:text-foreground"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Typography: Body Font */}
          <div className="pt-4 border-t border-border-custom space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block">
                  Body & Heading Font Family
                </label>
                <p className="text-xs text-text-muted">
                  Currently active:{" "}
                  <span className="font-semibold text-foreground">{selectedBodyFont}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableBodyFonts.map((font) => (
                <div
                  key={font}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                    selectedBodyFont === font
                      ? "bg-accent-soft text-accent border-accent/40 font-semibold"
                      : "bg-surface border-border-custom text-text-muted hover:text-foreground"
                  }`}
                  onClick={() => setSelectedBodyFont(font)}
                >
                  <span>{font}</span>
                  {availableBodyFonts.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeBodyFont(font);
                      }}
                      className="text-text-muted hover:text-red-500 cursor-pointer ml-1"
                      title={`Remove ${font}`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2 max-w-sm pt-1">
              <input
                type="text"
                placeholder="Add Google font name (e.g. Poppins)..."
                value={newBodyFont}
                onChange={(e) => setNewBodyFont(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomBodyFont();
                  }
                }}
                className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={addCustomBodyFont}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <Plus size={13} /> Add Font
              </button>
            </div>
          </div>

          {/* Typography: Monospace Font */}
          <div className="pt-4 border-t border-border-custom space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block">
                  Monospace & Code Font Family
                </label>
                <p className="text-xs text-text-muted">
                  Currently active:{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {selectedMonoFont}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableMonoFonts.map((font) => (
                <div
                  key={font}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer transition-colors ${
                    selectedMonoFont === font
                      ? "bg-accent-soft text-accent border-accent/40 font-semibold"
                      : "bg-surface border-border-custom text-text-muted hover:text-foreground"
                  }`}
                  onClick={() => setSelectedMonoFont(font)}
                >
                  <span>{font}</span>
                  {availableMonoFonts.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeMonoFont(font);
                      }}
                      className="text-text-muted hover:text-red-500 cursor-pointer ml-1"
                      title={`Remove ${font}`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2 max-w-sm pt-1">
              <input
                type="text"
                placeholder="Add Google mono font (e.g. JetBrains Mono)..."
                value={newMonoFont}
                onChange={(e) => setNewMonoFont(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomMonoFont();
                  }
                }}
                className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent font-mono"
              />
              <button
                type="button"
                onClick={addCustomMonoFont}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <Plus size={13} /> Add Font
              </button>
            </div>
          </div>
        </div>
      </CMSCard>

      {/* ── Google Analytics ── */}
      <CMSCard
        title="Google Analytics (GA4)"
        description="Monitor real-time visitors, page views, and engagement metrics via Google Tag Manager."
        action={
          <span className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded bg-surface text-accent border border-border-custom">
            <BarChart3 size={12} /> Analytics
          </span>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50">
            <div>
              <span className="text-xs font-semibold text-foreground block">
                Enable GA4 Tracking
              </span>
              <span className="text-[11px] text-text-muted">
                Injects Google Tag Manager gtag script on the public portfolio.
              </span>
            </div>
            <ToggleSwitch size="sm" checked={analyticsEnabled} onChange={setAnalyticsEnabled} />
          </div>

          <div className="max-w-md">
            <FormField
              label="GA4 Measurement ID"
              value={ga4MeasurementId}
              placeholder="G-XXXXXXXXXX"
              hint="Your Google Analytics 4 Stream Measurement ID"
              onChange={(e) => setGa4MeasurementId(e.target.value)}
            />
          </div>
        </div>
      </CMSCard>

      {/* ── Visibility & Section Control ── */}
      <CMSCard
        title="Visibility & Feature Flags"
        description="Toggle public visibility for individual page sections and the resume download action."
      >
        <div className="space-y-4">
          <div className="pb-4 border-b border-border-custom">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50 hover:bg-surface transition-colors">
                <span className="text-xs font-semibold text-foreground">Show Resume Button</span>
                <ToggleSwitch size="sm" checked={showResumeButton} onChange={setShowResumeButton} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(Object.keys(sections) as (keyof SiteSectionsVisibility)[]).map((key) => {
              const isVisible = sections[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50 hover:bg-surface transition-colors"
                >
                  <span className="text-xs font-semibold text-foreground capitalize">
                    {SECTION_LABELS[key]}
                  </span>
                  <ToggleSwitch size="sm" checked={isVisible} onChange={() => toggleSection(key)} />
                </div>
              );
            })}
          </div>
        </div>
      </CMSCard>

      {/* ── Navigation & Header Action ── */}
      <CMSCard
        title="Navigation & Header Action"
        description="Global top navigation bar CTA button label."
        action={
          <span className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded bg-surface text-text-muted border border-border-custom">
            <Compass size={12} /> Nav
          </span>
        }
      >
        <div className="max-w-md">
          <FormField
            label="Navbar CTA Button Text"
            value={navCtaLabel}
            hint="Calls to action leading directly to contact (e.g. Let's Talk)"
            onChange={(e) => setNavCtaLabel(e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Social Profiles ── */}
      <CMSCard
        title="Social Profiles"
        description="Connected platform profiles displayed in the Hero, Contact section, and Footer."
        action={
          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/20 text-xs font-semibold hover:bg-accent hover:text-text-inverse transition-colors cursor-pointer"
          >
            <Plus size={14} /> Add Social
          </button>
        }
      >
        <div className="space-y-3">
          {socials.map((s, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-full sm:w-1/3">
                <FormField
                  label="Network / Label"
                  value={s.label}
                  onChange={(e) => handleSocialChange(idx, "label", e.target.value)}
                />
              </div>
              <div className="w-full sm:flex-1">
                <FormField
                  label="Profile URL"
                  value={s.url}
                  onChange={(e) => handleSocialChange(idx, "url", e.target.value)}
                />
              </div>
              <div className="self-end sm:self-center pt-2 sm:pt-4">
                <button
                  type="button"
                  onClick={() => removeSocial(idx)}
                  className="p-2 text-text-muted hover:text-red-500 transition-colors cursor-pointer"
                  title="Remove social link"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CMSCard>

      {/* ── SEO & Meta ── */}
      <CMSCard
        title="SEO & Search Engine Metadata"
        description="Browser title tag and meta description for search engine results. Saved directly to live metadata."
        action={
          <span className="inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded bg-surface text-text-muted border border-border-custom">
            <Globe size={12} /> Meta
          </span>
        }
      >
        <div className="space-y-4">
          <FormField
            label="Site Title"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
          />
          <FormField
            as="textarea"
            label="Meta Description"
            rows={3}
            value={seoDescription}
            hint="Recommended 140–160 characters"
            onChange={(e) => setSeoDescription(e.target.value)}
          />
        </div>
      </CMSCard>
    </CMSPageLayout>
  );
}
