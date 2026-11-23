"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData, SiteSectionsVisibility } from "@/types/portfolio";
import {
  Plus,
  Trash2,
  X,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Monitor,
  Check,
  ArrowRight,
  Download,
  ExternalLink,
  Sparkles,
  Layers,
  Type,
  Terminal,
} from "lucide-react";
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
  // ── Vibrant Tech ──
  { name: "Hyper Orange", group: "Vibrant Tech", dark: "#f97316", light: "#ea580c" },
  { name: "Cyber Indigo", group: "Vibrant Tech", dark: "#6366f1", light: "#4f46e5" },
  { name: "Electric Violet", group: "Vibrant Tech", dark: "#a855f7", light: "#7c3aed" },
  { name: "Neon Cyan", group: "Vibrant Tech", dark: "#06b6d4", light: "#0891b2" },
  { name: "Vivid Sky", group: "Vibrant Tech", dark: "#38bdf8", light: "#0284c7" },

  // ── Modern Growth ──
  { name: "Emerald Green", group: "Modern Growth", dark: "#10b981", light: "#059669" },
  { name: "Forest Jade", group: "Modern Growth", dark: "#34d399", light: "#047857" },
  { name: "Warm Amber", group: "Modern Growth", dark: "#fbbf24", light: "#d97706" },
  { name: "Sunset Coral", group: "Modern Growth", dark: "#f43f5e", light: "#be123c" },
  { name: "Crimson Rose", group: "Modern Growth", dark: "#fb7185", light: "#e11d48" },

  // ── Editorial Prestige ──
  { name: "Champagne Gold", group: "Editorial Prestige", dark: "#eab308", light: "#ca8a04" },
  { name: "Amethyst", group: "Editorial Prestige", dark: "#c084fc", light: "#9333ea" },
  { name: "Ruby Fuchsia", group: "Editorial Prestige", dark: "#e879f9", light: "#c026d3" },
  { name: "Teal Glaze", group: "Editorial Prestige", dark: "#2dd4bf", light: "#0f766e" },
  { name: "Titanium Slate", group: "Editorial Prestige", dark: "#94a3b8", light: "#475569" },
];

const CURATED_FONT_PAIRINGS = [
  {
    name: "Modern Tech",
    tag: "Default",
    body: "Space Grotesk",
    mono: "DM Mono",
    description: "Bold neo-grotesque display with clean terminal monospace.",
  },
  {
    name: "Hyper Minimal",
    tag: "Clean",
    body: "Inter",
    mono: "JetBrains Mono",
    description: "Industry-standard UI clarity with precision code ligatures.",
  },
  {
    name: "Product Craft",
    tag: "Modern SaaS",
    body: "Plus Jakarta Sans",
    mono: "Fira Code",
    description: "Polished geometric sans paired with developer favorite code font.",
  },
  {
    name: "Warm Geometric",
    tag: "Friendly",
    body: "DM Sans",
    mono: "Space Mono",
    description: "Approachably curved headings with retro typewriter monospace character.",
  },
  {
    name: "Editorial Punch",
    tag: "Display",
    body: "Outfit",
    mono: "JetBrains Mono",
    description: "High-contrast bold headings balanced with crisp monospace accents.",
  },
];

const CURATED_BODY_FONTS = [
  { name: "Space Grotesk", category: "Neo-Grotesk", glyph: "Ag" },
  { name: "Inter", category: "High Legibility", glyph: "Aa" },
  { name: "Plus Jakarta Sans", category: "Geometric Sans", glyph: "Jk" },
  { name: "DM Sans", category: "Humanist Sans", glyph: "Aa" },
  { name: "Outfit", category: "Display Sans", glyph: "Of" },
  { name: "Poppins", category: "Rounded Sans", glyph: "Pp" },
];

const CURATED_MONO_FONTS = [
  { name: "DM Mono", category: "Public Default", glyph: "01" },
  { name: "JetBrains Mono", category: "Dev Favorite", glyph: "</>" },
  { name: "Fira Code", category: "Modern Coding", glyph: "{;}" },
  { name: "Space Mono", category: "Retro Tech", glyph: "_#" },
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
  const [previewTheme, setPreviewTheme] = useState<"dark" | "light">(
    initialData.config.appearance.defaultTheme === "light" ? "light" : "dark"
  );
  const activePreviewAccent = previewTheme === "dark" ? accentColor : accentColorLight;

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
            <div className="inline-flex items-center p-1 rounded-xl bg-surface border border-border-custom gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => setDefaultTheme("dark")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  defaultTheme === "light"
                    ? "bg-accent text-text-inverse shadow-xs"
                    : "text-text-muted hover:text-foreground"
                }`}
              >
                <Sun size={14} />
                <span>Light Theme</span>
              </button>
              <button
                type="button"
                onClick={() => setDefaultTheme("system")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  defaultTheme === "system"
                    ? "bg-accent text-text-inverse shadow-xs"
                    : "text-text-muted hover:text-foreground"
                }`}
              >
                <Monitor size={14} />
                <span>System</span>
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
            <div className="pt-3 border-t border-border-custom space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                  Curated Design System Palettes
                </span>
                <span className="text-[11px] font-mono text-text-muted/60">
                  Dual-tone: Dark &amp; Light calibrated pairs
                </span>
              </div>

              {["Vibrant Tech", "Modern Growth", "Editorial Prestige"].map((groupName) => {
                const groupPresets = COLOR_PRESETS.filter((p) => p.group === groupName);
                return (
                  <div key={groupName} className="space-y-1.5">
                    <span className="text-[11px] font-medium text-text-muted/80 block">
                      {groupName}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {groupPresets.map((preset) => {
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
                                ? "border-accent bg-accent-soft text-accent font-semibold shadow-xs"
                                : "border-border-custom bg-surface text-text-muted hover:text-foreground hover:border-border-custom/80"
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs flex-shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${preset.dark} 50%, ${preset.light} 50%)`,
                              }}
                            />
                            <span>{preset.name}</span>
                            {isSelected && <Check size={12} className="text-accent" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Component Preview Strip */}
            <div className="pt-5 border-t border-border-custom space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} style={{ color: activePreviewAccent }} />
                  <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                    Live Component Ecosystem Preview
                  </span>
                </div>
                {/* Preview Theme Mode Toggle */}
                <div className="inline-flex items-center p-0.5 rounded-lg bg-surface border border-border-custom gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTheme("dark")}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      previewTheme === "dark"
                        ? "bg-accent text-text-inverse shadow-xs"
                        : "text-text-muted hover:text-foreground"
                    }`}
                  >
                    <Moon size={11} /> Dark View
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTheme("light")}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      previewTheme === "light"
                        ? "bg-accent text-text-inverse shadow-xs"
                        : "text-text-muted hover:text-foreground"
                    }`}
                  >
                    <Sun size={11} /> Light View
                  </button>
                </div>
              </div>

              {/* Dynamic Theme Preview Canvas */}
              <div
                className="p-5 sm:p-6 rounded-2xl border transition-colors duration-200 space-y-6 shadow-sm"
                style={{
                  backgroundColor: previewTheme === "dark" ? "#09090b" : "#fafaf9",
                  borderColor: previewTheme === "dark" ? "#27272a" : "#e4e4e7",
                  color: previewTheme === "dark" ? "#fafafa" : "#09090b",
                }}
              >
                {/* 1. Real Section Header */}
                <div
                  className="pb-4 border-b"
                  style={{ borderColor: previewTheme === "dark" ? "#27272a" : "#e4e4e7" }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="h-px w-6 flex-shrink-0"
                      style={{ backgroundColor: activePreviewAccent }}
                    />
                    <span
                      className="font-mono text-xs font-semibold tracking-widest uppercase"
                      style={{ color: activePreviewAccent }}
                    >
                      Section Header · Featured Work
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                    Crafting Resilient Digital Products
                  </h3>
                  <p className="text-xs mt-1 opacity-70">
                    Demonstrating dynamic adaptation to active accent color in {previewTheme} mode.
                  </p>
                </div>

                {/* 2. Hero Component Elements (Status Pill & Bracketed Role) */}
                <div className="flex flex-wrap items-center gap-4">
                  <span
                    className="font-mono inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
                    style={{
                      backgroundColor: `${activePreviewAccent}18`,
                      borderColor: `${activePreviewAccent}35`,
                      color: activePreviewAccent,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                      style={{ backgroundColor: activePreviewAccent }}
                    />
                    Available for Work
                  </span>

                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-base font-bold" style={{ color: activePreviewAccent }}>
                      [
                    </span>
                    <span className="font-semibold">Full Stack Engineer</span>
                    <span className="text-base font-bold" style={{ color: activePreviewAccent }}>
                      ]
                    </span>
                  </div>

                  <span
                    className="font-mono text-xs font-semibold underline decoration-2 underline-offset-4 cursor-pointer inline-flex items-center gap-1"
                    style={{ color: activePreviewAccent }}
                  >
                    <span>manikantapitla.in</span>
                    <ExternalLink size={12} />
                  </span>
                </div>

                {/* 3. Primary & Secondary CTA Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 text-white shadow-xs transition-transform active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: activePreviewAccent,
                      boxShadow: `0 4px 14px ${activePreviewAccent}35`,
                    }}
                  >
                    <span>Explore Projects</span>
                    <ArrowRight size={13} />
                  </button>

                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 border transition-colors cursor-pointer"
                    style={{
                      borderColor: `${activePreviewAccent}50`,
                      color: activePreviewAccent,
                      backgroundColor: `${activePreviewAccent}08`,
                    }}
                  >
                    <Download size={13} />
                    <span>Download CV</span>
                  </button>
                </div>

                {/* 4. Real Experience Timeline Node */}
                <div
                  className="p-4 rounded-xl border relative"
                  style={{
                    borderColor: previewTheme === "dark" ? "#27272a" : "#e4e4e7",
                    backgroundColor: previewTheme === "dark" ? "#141416" : "#ffffff",
                  }}
                >
                  <div className="relative pl-6">
                    {/* Timeline line */}
                    <div
                      className="absolute left-[5px] top-2 bottom-0 w-px"
                      style={{
                        background: `linear-gradient(to bottom, ${activePreviewAccent}, ${activePreviewAccent}10)`,
                      }}
                    />
                    {/* Glowing Dot */}
                    <div
                      className="absolute left-0 top-1.5 w-3 h-3 rounded-full border-2"
                      style={{
                        borderColor: activePreviewAccent,
                        backgroundColor: previewTheme === "dark" ? "#141416" : "#ffffff",
                        boxShadow: `0 0 10px ${activePreviewAccent}50`,
                      }}
                    />
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-xs font-bold uppercase tracking-wider"
                        style={{ color: activePreviewAccent }}
                      >
                        2024 — Present
                      </span>
                      <span className="text-xs opacity-40">·</span>
                      <span className="text-xs font-bold">Senior Software Engineer</span>
                    </div>
                    <p
                      className="text-xs font-medium mt-0.5"
                      style={{ color: activePreviewAccent }}
                    >
                      Product Engineering &amp; Platform Architecture
                    </p>
                  </div>
                </div>

                {/* 5. Real Project Card Teaser & Interactive Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Project Card */}
                  <div
                    className="p-4 rounded-xl border transition-all"
                    style={{
                      borderColor: `${activePreviewAccent}35`,
                      backgroundColor: previewTheme === "dark" ? "#141416" : "#ffffff",
                      boxShadow: `0 4px 18px ${activePreviewAccent}10`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span
                        className="font-mono text-[10px] font-bold tracking-wider"
                        style={{ color: activePreviewAccent }}
                      >
                        #01 · FULL STACK
                      </span>
                      <span
                        className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded border"
                        style={{
                          backgroundColor: `${activePreviewAccent}15`,
                          color: activePreviewAccent,
                          borderColor: `${activePreviewAccent}30`,
                        }}
                      >
                        2025
                      </span>
                    </div>
                    <h5 className="text-sm font-bold mb-1">Portfolio &amp; Headless CMS</h5>
                    <p className="text-xs opacity-75 mb-3 line-clamp-2">
                      Next.js 16 App Router platform with Neon PostgreSQL, Turbopack, and Tailwind.
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {["Next.js", "TypeScript", "Drizzle", "Tailwind"].map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[10px] px-2 py-0.5 rounded border"
                          style={{
                            borderColor: previewTheme === "dark" ? "#27272a" : "#e4e4e7",
                            backgroundColor: previewTheme === "dark" ? "#18181b" : "#f4f4f5",
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Contact Input Focus Demo */}
                  <div
                    className="p-4 rounded-xl border flex flex-col justify-between"
                    style={{
                      borderColor: previewTheme === "dark" ? "#27272a" : "#e4e4e7",
                      backgroundColor: previewTheme === "dark" ? "#141416" : "#ffffff",
                    }}
                  >
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider block mb-1 text-text-muted">
                        Form Focus State
                      </span>
                      <p className="text-xs font-medium mb-3">
                        Accent outline and submit button interaction
                      </p>
                      <div className="relative">
                        <input
                          type="text"
                          readOnly
                          value="visitor@portfolio.com"
                          className="w-full text-xs font-mono px-3 py-2 rounded-lg border outline-none"
                          style={{
                            borderColor: activePreviewAccent,
                            backgroundColor: previewTheme === "dark" ? "#18181b" : "#fbfbfa",
                            boxShadow: `0 0 0 2px ${activePreviewAccent}25`,
                          }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="mt-3 w-full py-2 text-xs font-semibold text-white rounded-lg shadow-xs"
                      style={{ backgroundColor: activePreviewAccent }}
                    >
                      Send Message
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CMSCard>

      {/* ── Card 2: Typography ── */}
      <CMSCard
        title="Typography"
        description="Display headings, body typography, and monospace code styling across your public portfolio."
      >
        <div className="space-y-6">
          {/* 1. Curated Font Pairings */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                Curated Font Pairings
              </label>
              <span className="text-[11px] text-text-muted font-mono">1-Click Combinations</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {CURATED_FONT_PAIRINGS.map((pairing) => {
                const isActive =
                  selectedBodyFont.toLowerCase() === pairing.body.toLowerCase() &&
                  selectedMonoFont.toLowerCase() === pairing.mono.toLowerCase();
                return (
                  <button
                    key={pairing.name}
                    type="button"
                    onClick={() => {
                      setSelectedBodyFont(pairing.body);
                      setSelectedMonoFont(pairing.mono);
                    }}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? "border-accent bg-accent/10 shadow-xs ring-1 ring-accent/30"
                        : "border-border-custom bg-surface hover:border-border-custom/80 hover:bg-surface-elevated"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold text-foreground truncate">
                          {pairing.name}
                        </span>
                        {isActive && <Check size={13} className="text-accent shrink-0" />}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface border border-border-custom text-foreground">
                          {pairing.body}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-border-custom text-text-muted">
                          {pairing.mono}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] text-text-muted line-clamp-2">
                      {pairing.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Independent Font Customization */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border-custom">
            {/* Primary Body & Heading Font */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Type size={13} className="text-accent" />
                    <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                      Display &amp; Body Font
                    </label>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">
                    Headings, navigation, buttons, and content
                  </p>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-surface border border-border-custom text-foreground">
                  {selectedBodyFont}
                </span>
              </div>

              {/* Visual Body Font Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CURATED_BODY_FONTS.map((font) => {
                  const isSelected = selectedBodyFont.toLowerCase() === font.name.toLowerCase();
                  return (
                    <button
                      key={font.name}
                      type="button"
                      onClick={() => setSelectedBodyFont(font.name)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "border-accent bg-accent/10 shadow-xs ring-1 ring-accent/30"
                          : "border-border-custom bg-surface hover:border-border-custom/80 hover:bg-surface-elevated"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className="text-lg font-bold leading-none mb-1 text-foreground"
                          style={{ fontFamily: font.name }}
                        >
                          {font.glyph}
                        </span>
                        {isSelected && <Check size={12} className="text-accent shrink-0" />}
                      </div>
                      <div>
                        <span className="text-xs font-semibold block text-foreground truncate">
                          {font.name}
                        </span>
                        <span className="font-mono text-[9px] text-text-muted">
                          {font.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Body Font Input */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Custom Google Font (e.g. Roboto)..."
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
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Terminal size={13} className="text-accent" />
                    <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                      Monospace &amp; Code Font
                    </label>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">
                    Terminal nodes, badges, metrics, and code
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-surface border border-border-custom text-foreground">
                  {selectedMonoFont}
                </span>
              </div>

              {/* Visual Mono Font Cards */}
              <div className="grid grid-cols-2 gap-2">
                {CURATED_MONO_FONTS.map((font) => {
                  const isSelected = selectedMonoFont.toLowerCase() === font.name.toLowerCase();
                  return (
                    <button
                      key={font.name}
                      type="button"
                      onClick={() => setSelectedMonoFont(font.name)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "border-accent bg-accent/10 shadow-xs ring-1 ring-accent/30"
                          : "border-border-custom bg-surface hover:border-border-custom/80 hover:bg-surface-elevated"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className="text-base font-mono font-bold leading-none mb-1 text-foreground"
                          style={{ fontFamily: font.name }}
                        >
                          {font.glyph}
                        </span>
                        {isSelected && <Check size={12} className="text-accent shrink-0" />}
                      </div>
                      <div>
                        <span className="text-xs font-mono font-semibold block text-foreground truncate">
                          {font.name}
                        </span>
                        <span className="font-mono text-[9px] text-text-muted">
                          {font.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Mono Font Input */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Custom mono font (e.g. Source Code Pro)..."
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

          {/* 3. Live Public Portfolio Typographic Specimen */}
          <div className="p-4 sm:p-5 rounded-xl border border-border-custom bg-surface-elevated/40 space-y-4 pt-4 border-t border-border-custom">
            <div className="flex items-center justify-between pb-3 border-b border-border-custom/60 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                  Live Typographic Hierarchy
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-accent/10 text-accent font-semibold border border-accent/20">
                  {selectedBodyFont} + {selectedMonoFont}
                </span>
              </div>
              <span className="text-[11px] text-text-muted hidden sm:inline">
                Real-time portfolio layout preview
              </span>
            </div>

            {/* Public Section Tag & Headline Hierarchy */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-xs font-semibold px-2 py-0.5 rounded border"
                  style={{
                    fontFamily: selectedMonoFont,
                    color: activePreviewAccent,
                    backgroundColor: `${activePreviewAccent}15`,
                    borderColor: `${activePreviewAccent}30`,
                  }}
                >
                  // 01. ARCHITECTURE &amp; SYSTEMS
                </span>
                <span className="text-xs text-text-muted">· Public Heading Scale</span>
              </div>
              <h3
                className="text-xl sm:text-2xl font-bold tracking-tight text-foreground"
                style={{ fontFamily: selectedBodyFont }}
              >
                Engineering resilient web systems &amp; elegant user interfaces.
              </h3>
              <p
                className="text-xs sm:text-sm text-text-muted leading-relaxed max-w-2xl"
                style={{ fontFamily: selectedBodyFont }}
              >
                Specialized in full-stack architecture, distributed data pipelines, and reactive
                interfaces. Balancing robust backend infrastructure with pixel-perfect design craft.
              </p>
            </div>

            {/* Public Code Terminal Showcase */}
            <div
              className="p-3.5 rounded-xl border border-border-custom bg-surface font-mono text-xs overflow-x-auto shadow-inner"
              style={{ fontFamily: selectedMonoFont }}
            >
              <div className="flex items-center justify-between text-[11px] text-text-muted pb-2 mb-2 border-b border-border-custom/60">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block" />
                  <span className="ml-2 font-mono text-[10px]">portfolio.config.ts</span>
                </div>
                <span className="text-[10px] text-accent font-semibold">TypeScript</span>
              </div>
              <pre className="text-text-muted leading-relaxed">
                <span className="text-accent font-semibold">export const</span>{" "}
                <span className="text-foreground font-bold">engineer</span> = &#123;{"\n"}
                {"  "}name: <span className="text-emerald-400">&quot;Manikanta Pitla&quot;</span>,
                {"\n"}
                {"  "}role:{" "}
                <span className="text-emerald-400">&quot;Senior Full-Stack Developer&quot;</span>,
                {"\n"}
                {"  "}stack: [<span className="text-sky-400">&quot;Next.js&quot;</span>,{" "}
                <span className="text-sky-400">&quot;TypeScript&quot;</span>,{" "}
                <span className="text-sky-400">&quot;PostgreSQL&quot;</span>,{" "}
                <span className="text-sky-400">&quot;Tailwind&quot;</span>],{"\n"}
                {"  "}status:{" "}
                <span className="text-accent font-medium">&quot;Active &amp; Available&quot;</span>
                {"\n"}
                &#125;;
              </pre>
            </div>

            {/* Character Anatomy Scale Ruler */}
            <div className="pt-3 border-t border-border-custom/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-text-muted">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  Glyphs
                </span>
                <span
                  className="tracking-widest font-medium text-foreground/80"
                  style={{ fontFamily: selectedBodyFont }}
                >
                  Aa Bb Gg Rr 0123456789
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  Mono Code
                </span>
                <span
                  className="font-mono tracking-widest text-foreground/80"
                  style={{ fontFamily: selectedMonoFont }}
                >
                  &#123;&lt;/&gt;&#125; $ = &gt; 0x1F
                </span>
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
