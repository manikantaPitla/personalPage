"use client";

import { useState } from "react";
import { Check, ChevronDown, Eye, Monitor, Moon, Sun } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import ThemePreviewDialog from "./ThemePreviewDialog";

const COLOR_PRESETS = [
    { name: "Hyper Orange", group: "Vibrant Tech", dark: "#f97316", light: "#ea580c" },
    { name: "Cyber Indigo", group: "Vibrant Tech", dark: "#6366f1", light: "#4f46e5" },
    { name: "Electric Violet", group: "Vibrant Tech", dark: "#a855f7", light: "#7c3aed" },
    { name: "Neon Cyan", group: "Vibrant Tech", dark: "#06b6d4", light: "#0891b2" },
    { name: "Vivid Sky", group: "Vibrant Tech", dark: "#38bdf8", light: "#0284c7" },
    { name: "Emerald Green", group: "Modern Growth", dark: "#10b981", light: "#059669" },
    { name: "Forest Jade", group: "Modern Growth", dark: "#34d399", light: "#047857" },
    { name: "Warm Amber", group: "Modern Growth", dark: "#fbbf24", light: "#d97706" },
    { name: "Sunset Coral", group: "Modern Growth", dark: "#f43f5e", light: "#be123c" },
    { name: "Crimson Rose", group: "Modern Growth", dark: "#fb7185", light: "#e11d48" },
    { name: "Champagne Gold", group: "Editorial Prestige", dark: "#eab308", light: "#ca8a04" },
    { name: "Amethyst", group: "Editorial Prestige", dark: "#c084fc", light: "#9333ea" },
    { name: "Ruby Fuchsia", group: "Editorial Prestige", dark: "#e879f9", light: "#c026d3" },
    { name: "Teal Glaze", group: "Editorial Prestige", dark: "#2dd4bf", light: "#0f766e" },
    { name: "Titanium Slate", group: "Editorial Prestige", dark: "#94a3b8", light: "#475569" },
];

const BODY_FONT_OPTIONS = ["Space Grotesk", "Inter", "Plus Jakarta Sans", "DM Sans", "Outfit", "Poppins"];
const MONO_FONT_OPTIONS = ["DM Mono", "JetBrains Mono", "Fira Code", "Space Mono"];

const THEME_MODES = [
    { value: "dark", label: "Dark Theme", icon: Moon },
    { value: "light", label: "Light Theme", icon: Sun },
    { value: "system", label: "System", icon: Monitor },
] as const;

interface AppearanceProps {
    defaultTheme: "dark" | "light" | "system";
    onDefaultThemeChange: (theme: "dark" | "light" | "system") => void;
    accentColor: string;
    onAccentColorChange: (color: string) => void;
    accentColorLight: string;
    onAccentColorLightChange: (color: string) => void;
    selectedBodyFont: string;
    onBodyFontChange: (font: string) => void;
    selectedMonoFont: string;
    onMonoFontChange: (font: string) => void;
}

export default function Appearance({
    defaultTheme,
    onDefaultThemeChange,
    accentColor,
    onAccentColorChange,
    accentColorLight,
    onAccentColorLightChange,
    selectedBodyFont,
    onBodyFontChange,
    selectedMonoFont,
    onMonoFontChange,
}: AppearanceProps) {
    const [previewTheme, setPreviewTheme] = useState<"dark" | "light">(defaultTheme === "light" ? "light" : "dark");
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const activePreviewAccent = previewTheme === "dark" ? accentColor : accentColorLight;

    const accentInputs = [
        {
            label: "Dark Mode Accent",
            ariaLabel: "Pick dark mode accent color",
            placeholder: "#F97316",
            value: accentColor,
            onChange: onAccentColorChange,
        },
        {
            label: "Light Mode Accent",
            ariaLabel: "Pick light mode accent color",
            placeholder: "#EA580C",
            value: accentColorLight,
            onChange: onAccentColorLightChange,
        },
    ];

    const matchedPreset = COLOR_PRESETS.find(
        (p) => p.dark.toLowerCase() === accentColor.toLowerCase() && p.light.toLowerCase() === accentColorLight.toLowerCase()
    );

    return (
        <div className="divide-y divide-border-custom/70 space-y-6 [&>*:not(:first-child)]:pt-6">
            <CMSCard variant="section" title="Theme & Colors" description="Default theme mode, dark and light accent colors, and live brand component preview.">
                <div className="space-y-6">
                    <div>
                        <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-2">Default Theme Mode</label>
                        <SegmentedTabs
                            ariaLabel="Default theme mode"
                            value={defaultTheme}
                            onChange={onDefaultThemeChange}
                            items={THEME_MODES.map(({ value, label, icon: Icon }) => ({
                                id: value,
                                label,
                                icon: <Icon size={14} />,
                            }))}
                        />
                    </div>

                    <div className="pt-4 border-t border-border-custom space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {accentInputs.map((input) => (
                                <div key={input.label}>
                                    <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                                        {input.label}
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="relative w-10 h-10 rounded-xl border-2 border-border-custom shadow-xs overflow-hidden cursor-pointer flex-shrink-0 group hover:scale-105 transition-transform"
                                            style={{ backgroundColor: input.value }}
                                        >
                                            <input
                                                type="color"
                                                value={input.value}
                                                onChange={(e) => input.onChange(e.target.value)}
                                                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                                                aria-label={input.ariaLabel}
                                            />
                                        </div>
                                        <div className="relative flex-1">
                                            <input
                                                type="text"
                                                value={input.value}
                                                onChange={(e) => input.onChange(e.target.value)}
                                                className="w-full bg-surface border border-border-custom rounded-lg pl-3 pr-8 py-2.5 text-foreground text-xs font-mono uppercase focus:outline-none focus:border-accent"
                                                placeholder={input.placeholder}
                                            />
                                            <span
                                                className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-border-custom/50"
                                                style={{ backgroundColor: input.value }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-border-custom space-y-2.5">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">Color Presets</span>
                                <span className="text-[11px] text-text-muted">{matchedPreset?.name ?? "Custom Palette"}</span>
                            </div>

                            <div className="flex flex-wrap gap-2 items-center">
                                {COLOR_PRESETS.map((preset) => {
                                    const isSelected =
                                        accentColor.toLowerCase() === preset.dark.toLowerCase() &&
                                        accentColorLight.toLowerCase() === preset.light.toLowerCase();
                                    return (
                                        <button
                                            key={preset.name}
                                            type="button"
                                            title={`${preset.name} (${preset.group}) — Dark: ${preset.dark}, Light: ${preset.light}`}
                                            onClick={() => {
                                                onAccentColorChange(preset.dark);
                                                onAccentColorLightChange(preset.light);
                                            }}
                                            className={`relative w-7 h-7 rounded-full transition-all cursor-pointer flex items-center justify-center border ${
                                                isSelected
                                                    ? "ring-2 ring-accent ring-offset-2 ring-offset-surface scale-110 border-accent"
                                                    : "border-black/15 hover:scale-110 opacity-85 hover:opacity-100"
                                            }`}
                                            style={{ background: `linear-gradient(135deg, ${preset.dark} 50%, ${preset.light} 50%)` }}
                                        >
                                            {isSelected && <Check size={11} className="text-white drop-shadow-sm" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-border-custom flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-0.5">
                                    Component Preview
                                </span>
                                <p className="text-xs text-text-muted">
                                    Test your accent colors against portfolio buttons, badges, cards, and interactive focus states.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsPreviewOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-foreground transition-colors cursor-pointer shadow-xs shrink-0 self-start sm:self-auto"
                            >
                                <Eye size={13} className="text-accent" />
                                <span>View Preview</span>
                            </button>
                        </div>
                    </div>
                </div>
            </CMSCard>

            <CMSCard variant="section" title="Typography" description="Select the primary display font and monospace code font for your public portfolio.">
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                                Display &amp; Body Font
                            </label>
                            <p className="text-xs text-text-muted mb-2">Headings, body copy, and navigation</p>
                            <div className="relative">
                                <select
                                    value={selectedBodyFont}
                                    onChange={(e) => onBodyFontChange(e.target.value)}
                                    className="w-full bg-surface border border-border-custom rounded-lg px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-accent transition-colors cursor-pointer appearance-none pr-8"
                                >
                                    {!BODY_FONT_OPTIONS.includes(selectedBodyFont) && <option value={selectedBodyFont}>{selectedBodyFont} (Custom)</option>}
                                    {BODY_FONT_OPTIONS.map((font) => (
                                        <option key={font} value={font}>
                                            {font} {font === "Space Grotesk" ? "(Default)" : ""}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                            </div>
                        </div>

                        <div>
                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                                Monospace &amp; Code Font
                            </label>
                            <p className="text-xs text-text-muted mb-2">Code blocks, metric badges, and terminal tags</p>
                            <div className="relative">
                                <select
                                    value={selectedMonoFont}
                                    onChange={(e) => onMonoFontChange(e.target.value)}
                                    className="w-full bg-surface border border-border-custom rounded-lg px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-accent transition-colors cursor-pointer appearance-none pr-8 font-mono"
                                >
                                    {!MONO_FONT_OPTIONS.includes(selectedMonoFont) && <option value={selectedMonoFont}>{selectedMonoFont} (Custom)</option>}
                                    {MONO_FONT_OPTIONS.map((font) => (
                                        <option key={font} value={font}>
                                            {font} {font === "DM Mono" ? "(Default)" : ""}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    <div className="pt-3 border-t border-border-custom flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono text-[10px] uppercase text-text-muted shrink-0">Sample:</span>
                            <span className="text-foreground font-semibold truncate" style={{ fontFamily: selectedBodyFont }}>
                                Engineering resilient web systems &amp; elegant user interfaces.
                            </span>
                        </div>
                        <span
                            className="font-mono text-[11px] text-accent px-2 py-0.5 rounded bg-accent/10 border border-accent/20 shrink-0 self-start sm:self-auto"
                            style={{ fontFamily: selectedMonoFont }}
                        >
                            const stack = [&quot;Next.js&quot;, &quot;TS&quot;];
                        </span>
                    </div>
                </div>
            </CMSCard>

            <ThemePreviewDialog
                open={isPreviewOpen}
                onOpenChange={setIsPreviewOpen}
                previewTheme={previewTheme}
                onPreviewThemeChange={setPreviewTheme}
                activePreviewAccent={activePreviewAccent}
            />
        </div>
    );
}
