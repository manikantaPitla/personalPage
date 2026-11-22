"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData, SiteSectionsVisibility } from "@/types/portfolio";
import { Plus, Trash2, X, Eye, EyeOff, Sun, Moon, Check } from "lucide-react";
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

const COLOR_PRESETS = [
  { name: "Orange", dark: "#f97316", light: "#ea580c" },
  { name: "Indigo", dark: "#6366f1", light: "#4f46e5" },
  { name: "Emerald", dark: "#10b981", light: "#059669" },
  { name: "Sky", dark: "#38bdf8", light: "#0284c7" },
  { name: "Rose", dark: "#fb7185", light: "#e11d48" },
  { name: "Violet", dark: "#a855f7", light: "#7c3aed" },
  { name: "Amber", dark: "#fbbf24", light: "#d97706" },
];

const CURATED_BODY_FONTS = [
  {
    name: "Space Grotesk",
    category: "Modern Tech",
    sample: "Building thoughtful products end to end.",
  },
  {
    name: "Inter",
    category: "High Legibility",
    sample: "Building thoughtful products end to end.",
  },
  {
    name: "DM Sans",
    category: "Friendly & Clean",
    sample: "Building thoughtful products end to end.",
  },
  {
    name: "Plus Jakarta Sans",
    category: "Geometric",
    sample: "Building thoughtful products end to end.",
  },
  { name: "Outfit", category: "Display Sans", sample: "Building thoughtful products end to end." },
  {
    name: "Poppins",
    category: "Rounded & Warm",
    sample: "Building thoughtful products end to end.",
  },
];

const CURATED_MONO_FONTS = [
  { name: "DM Mono", category: "Clean Monospace", sample: 'const role = "Full Stack";' },
  { name: "JetBrains Mono", category: "Developer Favorite", sample: 'const role = "Full Stack";' },
  { name: "Fira Code", category: "Modern Coding", sample: 'const role = "Full Stack";' },
  { name: "Space Mono", category: "Retro Tech", sample: 'const role = "Full Stack";' },
];

export default function Settings({ initialData }: { initialData: UnifiedPortfolioData }) {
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

  // Typography font selections
  const [selectedBodyFont, setSelectedBodyFont] = useState(initialData.config.appearance.fontBody);
  const [newBodyFont, setNewBodyFont] = useState("");

  const [selectedMonoFont, setSelectedMonoFont] = useState(initialData.config.appearance.fontMono);
  const [newMonoFont, setNewMonoFont] = useState("");

  const handleAddCustomBodyFont = () => {
    const trimmed = newBodyFont.trim();
    if (!trimmed) return;
    setSelectedBodyFont(trimmed);
    setNewBodyFont("");
  };

  const handleAddCustomMonoFont = () => {
    const trimmed = newMonoFont.trim();
    if (!trimmed) return;
    setSelectedMonoFont(trimmed);
    setNewMonoFont("");
  };

  // Analytics
  const [ga4MeasurementId, setGa4MeasurementId] = useState(
    initialData.config.analytics.ga4MeasurementId
  );
  const [analyticsEnabled, setAnalyticsEnabled] = useState(
    initialData.config.analytics.analyticsEnabled
  );
  const [showMeasurementId, setShowMeasurementId] = useState(false);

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
      eyebrow="Settings"
      title="Site Settings"
      description="Theme appearance, section visibility, social links, and SEO metadata."
      onAction={handleSave}
    >
      {/* ── Google Fonts preview link for typography cards ── */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=DM+Mono&family=DM+Sans:wght@400;600&family=Fira+Code&family=Inter:wght@400;600&family=JetBrains+Mono&family=Outfit:wght@400;600&family=Plus+Jakarta+Sans:wght@400;600&family=Poppins:wght@400;600&family=Space+Grotesk:wght@400;600&family=Space+Mono&display=swap"
      />

      {/* ── Card 1: Theme & Colors ── */}
      <CMSCard
        title="Theme & Colors"
        description="Default theme mode, dark and light accent colors, and live brand component preview."
      >
        <div className="space-y-6">
          {/* Default Theme Segmented Switch */}
          <div>
            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-2">
              Default Theme Mode
            </label>
            <div className="inline-flex items-center p-1 rounded-xl bg-surface border border-border-custom gap-1">
              <button
                type="button"
                onClick={() => setDefaultTheme("dark")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  defaultTheme === "dark"
                    ? "bg-accent text-text-inverse shadow-xs"
                    : "text-text-muted hover:text-foreground"
                }`}
              >
                <Moon size={14} />
                <span>Dark Theme</span>
              </button>
              <button
                type="button"
                onClick={() => setDefaultTheme("light")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  defaultTheme === "light"
                    ? "bg-accent text-text-inverse shadow-xs"
                    : "text-text-muted hover:text-foreground"
                }`}
              >
                <Sun size={14} />
                <span>Light Theme</span>
              </button>
            </div>
          </div>

          {/* Accent Color Inputs (Dark & Light) */}
          <div className="pt-4 border-t border-border-custom space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Dark Accent */}
              <div>
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                  Dark Mode Accent
                </label>
                <div className="flex items-center gap-3">
                  <div
                    className="relative w-10 h-10 rounded-xl border-2 border-border-custom shadow-xs overflow-hidden cursor-pointer flex-shrink-0 group hover:scale-105 transition-transform"
                    style={{ backgroundColor: accentColor }}
                  >
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      aria-label="Pick dark mode accent color"
                    />
                  </div>
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-full bg-surface border border-border-custom rounded-lg pl-3 pr-8 py-2.5 text-foreground text-xs font-mono uppercase focus:outline-none focus:border-accent"
                      placeholder="#F97316"
                    />
                    <span
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-border-custom/50"
                      style={{ backgroundColor: accentColor }}
                    />
                  </div>
                </div>
              </div>

              {/* Light Accent */}
              <div>
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                  Light Mode Accent
                </label>
                <div className="flex items-center gap-3">
                  <div
                    className="relative w-10 h-10 rounded-xl border-2 border-border-custom shadow-xs overflow-hidden cursor-pointer flex-shrink-0 group hover:scale-105 transition-transform"
                    style={{ backgroundColor: accentColorLight }}
                  >
                    <input
                      type="color"
                      value={accentColorLight}
                      onChange={(e) => setAccentColorLight(e.target.value)}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      aria-label="Pick light mode accent color"
                    />
                  </div>
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={accentColorLight}
                      onChange={(e) => setAccentColorLight(e.target.value)}
                      className="w-full bg-surface border border-border-custom rounded-lg pl-3 pr-8 py-2.5 text-foreground text-xs font-mono uppercase focus:outline-none focus:border-accent"
                      placeholder="#EA580C"
                    />
                    <span
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-border-custom/50"
                      style={{ backgroundColor: accentColorLight }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Preset Palette Bar */}
            <div className="pt-2">
              <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-2">
                Quick Preset Palettes
              </span>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((preset) => {
                  const isSelected =
                    accentColor.toLowerCase() === preset.dark.toLowerCase() &&
                    accentColorLight.toLowerCase() === preset.light.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setAccentColor(preset.dark);
                        setAccentColorLight(preset.light);
                      }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? "border-accent bg-accent/10 text-accent font-semibold shadow-xs"
                          : "border-border-custom bg-surface text-text-muted hover:text-foreground hover:border-border-custom/80"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.dark }}
                      />
                      <span>{preset.name}</span>
                      {isSelected && <Check size={12} className="text-accent" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Component Preview Strip */}
            <div className="pt-4 border-t border-border-custom">
              <div className="p-4 rounded-xl border border-border-custom bg-surface-elevated/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                    Live Accent Preview
                  </span>
                  <span className="text-[11px] text-text-muted">Active brand color rendering</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-xs transition-transform active:scale-95 cursor-default"
                    style={{ backgroundColor: accentColor }}
                  >
                    View Projects
                  </button>
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
                    style={{
                      backgroundColor: `${accentColor}18`,
                      color: accentColor,
                      borderColor: `${accentColor}35`,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />
                    Available for Work
                  </span>
                  <span
                    className="text-xs font-semibold underline decoration-2 underline-offset-4 cursor-default"
                    style={{ color: accentColor }}
                  >
                    manikantapitla.in ↗
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CMSCard>

      {/* ── Card 2: Typography ── */}
      <CMSCard
        title="Typography"
        description="Primary display font and monospace code font applied across the site."
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Primary Body & Heading Font */}
            <div className="space-y-3">
              <div>
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block">
                  Body & Heading Font
                </label>
                <p className="text-xs text-text-muted mt-0.5">
                  Active: <span className="font-semibold text-foreground">{selectedBodyFont}</span>
                </p>
              </div>

              {/* Curated Font Pills */}
              <div className="flex flex-wrap gap-1.5">
                {CURATED_BODY_FONTS.map((font) => {
                  const isSelected = selectedBodyFont.toLowerCase() === font.name.toLowerCase();
                  return (
                    <button
                      key={font.name}
                      type="button"
                      onClick={() => setSelectedBodyFont(font.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? "border-accent bg-accent/10 text-accent font-semibold shadow-xs"
                          : "border-border-custom bg-surface text-text-muted hover:text-foreground hover:bg-surface-elevated"
                      }`}
                    >
                      <span style={{ fontFamily: font.name }}>{font.name}</span>
                      {isSelected && <Check size={12} className="text-accent" />}
                    </button>
                  );
                })}
              </div>

              {/* Custom Font Input */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Custom font name (e.g. Plus Jakarta Sans)..."
                  value={newBodyFont}
                  onChange={(e) => setNewBodyFont(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomBodyFont();
                    }
                  }}
                  className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={handleAddCustomBodyFont}
                  disabled={!newBodyFont.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Plus size={13} /> Apply
                </button>
              </div>
            </div>

            {/* Monospace Code Font */}
            <div className="space-y-3">
              <div>
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block">
                  Monospace & Code Font
                </label>
                <p className="text-xs text-text-muted mt-0.5">
                  Active:{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {selectedMonoFont}
                  </span>
                </p>
              </div>

              {/* Curated Font Pills */}
              <div className="flex flex-wrap gap-1.5">
                {CURATED_MONO_FONTS.map((font) => {
                  const isSelected = selectedMonoFont.toLowerCase() === font.name.toLowerCase();
                  return (
                    <button
                      key={font.name}
                      type="button"
                      onClick={() => setSelectedMonoFont(font.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all cursor-pointer ${
                        isSelected
                          ? "border-accent bg-accent/10 text-accent font-semibold shadow-xs"
                          : "border-border-custom bg-surface text-text-muted hover:text-foreground hover:bg-surface-elevated"
                      }`}
                    >
                      <span>{font.name}</span>
                      {isSelected && <Check size={12} className="text-accent" />}
                    </button>
                  );
                })}
              </div>

              {/* Custom Mono Font Input */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Custom mono font (e.g. JetBrains Mono)..."
                  value={newMonoFont}
                  onChange={(e) => setNewMonoFont(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomMonoFont();
                    }
                  }}
                  className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-1.5 text-xs font-mono text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={handleAddCustomMonoFont}
                  disabled={!newMonoFont.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Plus size={13} /> Apply
                </button>
              </div>
            </div>
          </div>

          {/* Unified Live Typography Specimen Box */}
          <div className="p-4 sm:p-5 rounded-xl border border-border-custom bg-surface-elevated/40 space-y-4 pt-4 border-t border-border-custom">
            <div className="flex items-center justify-between pb-3 border-b border-border-custom/60">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                  Live Typography Specimen
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-accent/10 text-accent font-semibold border border-accent/20">
                  {selectedBodyFont} + {selectedMonoFont}
                </span>
              </div>
              <span className="text-[11px] text-text-muted hidden sm:inline">
                Real-time font preview
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-text-muted block mb-1">
                  Display Heading ({selectedBodyFont})
                </span>
                <h3
                  className="text-lg sm:text-xl font-bold text-foreground tracking-tight"
                  style={{ fontFamily: selectedBodyFont }}
                >
                  Crafting scalable web experiences & distributed systems.
                </h3>
              </div>

              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-text-muted block mb-1">
                  Body Copy ({selectedBodyFont})
                </span>
                <p
                  className="text-xs sm:text-sm text-text-muted leading-relaxed"
                  style={{ fontFamily: selectedBodyFont }}
                >
                  Full-stack engineer passionate about cloud architecture, interactive design, and
                  reliable developer tooling. Creating robust applications with modern web
                  technologies.
                </p>
              </div>

              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-text-muted block mb-1">
                  Code & Monospace ({selectedMonoFont})
                </span>
                <div
                  className="p-3 rounded-lg bg-surface border border-border-custom font-mono text-xs text-foreground flex items-center justify-between overflow-x-auto"
                  style={{ fontFamily: selectedMonoFont }}
                >
                  <code>
                    const engineer = &#123; name: &quot;Manikanta Pitla&quot;, role: &quot;Full
                    Stack&quot; &#125;;
                  </code>
                  <span className="text-[10px] text-accent shrink-0 ml-2 font-semibold">
                    200 OK
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CMSCard>

      {/* ── Section Visibility ── */}
      <CMSCard
        title="Section Visibility"
        description="Show or hide sections and actions on the public site."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50 hover:bg-surface transition-colors">
            <span className="text-xs font-semibold text-foreground">Resume Button</span>
            <ToggleSwitch size="sm" checked={showResumeButton} onChange={setShowResumeButton} />
          </div>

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
      </CMSCard>

      {/* ── Navigation ── */}
      <CMSCard title="Navigation" description="Top navigation bar call-to-action button.">
        <div className="max-w-md">
          <FormField
            label="CTA Button Label"
            value={navCtaLabel}
            onChange={(e) => setNavCtaLabel(e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Social Links ── */}
      <CMSCard
        title="Social Links"
        description="Social profiles displayed across the Hero, Contact section, and Footer."
        action={
          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/20 text-xs font-semibold hover:bg-accent hover:text-text-inverse transition-colors cursor-pointer"
          >
            <Plus size={14} /> Add Link
          </button>
        }
      >
        <div className="space-y-3">
          {socials.map((s, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-full sm:w-1/3">
                <FormField
                  label="Platform"
                  value={s.label}
                  onChange={(e) => handleSocialChange(idx, "label", e.target.value)}
                />
              </div>
              <div className="w-full sm:flex-1">
                <FormField
                  label="URL"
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

      {/* ── SEO ── */}
      <CMSCard title="SEO" description="Browser title and meta description for search engines.">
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
            onChange={(e) => setSeoDescription(e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Google Analytics ── */}
      <CMSCard
        title="Google Analytics"
        description="Visitor tracking and measurement configuration."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50">
            <div>
              <span className="text-xs font-semibold text-foreground block">
                Enable GA4 Tracking
              </span>
              <span className="text-[11px] text-text-muted">
                Injects gtag script on the public site.
              </span>
            </div>
            <ToggleSwitch size="sm" checked={analyticsEnabled} onChange={setAnalyticsEnabled} />
          </div>

          <div className="max-w-md">
            <FormField
              label="Measurement ID"
              type={showMeasurementId ? "text" : "password"}
              value={ga4MeasurementId}
              placeholder="G-XXXXXXXXXX"
              onChange={(e) => setGa4MeasurementId(e.target.value)}
              rightAction={
                <button
                  type="button"
                  onClick={() => setShowMeasurementId(!showMeasurementId)}
                  className="p-1 text-text-muted hover:text-foreground transition-colors cursor-pointer"
                  title={showMeasurementId ? "Hide Measurement ID" : "Show Measurement ID"}
                  aria-label={showMeasurementId ? "Hide Measurement ID" : "Show Measurement ID"}
                >
                  {showMeasurementId ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />
          </div>
        </div>
      </CMSCard>
    </CMSPageLayout>
  );
}
