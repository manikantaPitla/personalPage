import type { SiteSectionsVisibility } from "@/types/portfolio";

export interface ColorPreset {
  name: string;
  dark: string;
  light: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { name: "Hyper Orange", dark: "#f97316", light: "#ea580c" },
  { name: "Cyber Indigo", dark: "#6366f1", light: "#4f46e5" },
  { name: "Electric Violet", dark: "#a855f7", light: "#7c3aed" },
  { name: "Neon Cyan", dark: "#06b6d4", light: "#0891b2" },
  { name: "Vivid Sky", dark: "#38bdf8", light: "#0284c7" },
  { name: "Emerald Green", dark: "#10b981", light: "#059669" },
  { name: "Forest Jade", dark: "#34d399", light: "#047857" },
  { name: "Warm Amber", dark: "#fbbf24", light: "#d97706" },
  { name: "Sunset Coral", dark: "#f43f5e", light: "#be123c" },
  { name: "Crimson Rose", dark: "#fb7185", light: "#e11d48" },
  { name: "Champagne Gold", dark: "#eab308", light: "#ca8a04" },
  { name: "Amethyst", dark: "#c084fc", light: "#9333ea" },
  { name: "Ruby Fuchsia", dark: "#e879f9", light: "#c026d3" },
  { name: "Teal Glaze", dark: "#2dd4bf", light: "#0f766e" },
  { name: "Titanium Slate", dark: "#94a3b8", light: "#475569" },
];

export const BODY_FONT_OPTIONS = [
  "Space Grotesk",
  "Inter",
  "Plus Jakarta Sans",
  "DM Sans",
  "Outfit",
  "Poppins",
];

export const MONO_FONT_OPTIONS = ["DM Mono", "JetBrains Mono", "Fira Code", "Space Mono"];

export const SECTION_LABELS: Record<keyof SiteSectionsVisibility, string> = {
  about: "About",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  github: "GitHub activity",
  contact: "Contact",
};

export const sameColor = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();
