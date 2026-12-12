"use client";

import { Plus, Trash2 } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import type { SiteSectionsVisibility, SocialLink } from "@/features/portfolio/types";

const SECTION_LABELS: Record<keyof SiteSectionsVisibility, string> = {
    about: "About",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    github: "GitHub",
    contact: "Contact",
};

interface SiteVisibilityProps {
    showResumeButton: boolean;
    onShowResumeButtonChange: (val: boolean) => void;
    sections: SiteSectionsVisibility;
    onToggleSection: (key: keyof SiteSectionsVisibility) => void;
    navCtaLabel: string;
    onNavCtaLabelChange: (val: string) => void;
    socials: SocialLink[];
    onAddSocial: () => void;
    onRemoveSocial: (idx: number) => void;
    onSocialChange: (idx: number, field: "label" | "url", val: string) => void;
}

export default function SiteVisibility({
    showResumeButton,
    onShowResumeButtonChange,
    sections,
    onToggleSection,
    navCtaLabel,
    onNavCtaLabelChange,
    socials,
    onAddSocial,
    onRemoveSocial,
    onSocialChange,
}: SiteVisibilityProps) {
    return (
        <div className="divide-y divide-border-custom/70 space-y-6 [&>*:not(:first-child)]:pt-6">
            <CMSCard variant="section" title="Section Visibility" description="Show or hide sections and actions on the public site.">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50 hover:bg-surface transition-colors">
                        <span className="text-xs font-semibold text-foreground">Resume Button</span>
                        <ToggleSwitch size="sm" checked={showResumeButton} onChange={onShowResumeButtonChange} />
                    </div>

                    {(Object.keys(sections) as (keyof SiteSectionsVisibility)[]).map((key) => (
                        <div
                            key={key}
                            className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50 hover:bg-surface transition-colors"
                        >
                            <span className="text-xs font-semibold text-foreground capitalize">{SECTION_LABELS[key]}</span>
                            <ToggleSwitch size="sm" checked={sections[key]} onChange={() => onToggleSection(key)} />
                        </div>
                    ))}
                </div>
            </CMSCard>

            <CMSCard variant="section" title="Navigation" description="Top navigation bar call-to-action button.">
                <div className="max-w-md">
                    <FormField label="CTA Button Label" value={navCtaLabel} onChange={(e) => onNavCtaLabelChange(e.target.value)} />
                </div>
            </CMSCard>

            <CMSCard
                variant="section"
                title="Social Links"
                description="Social profiles displayed across the Hero, Contact section, and Footer."
                action={
                    <button
                        type="button"
                        onClick={onAddSocial}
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
                                <FormField label="Platform" value={s.label} onChange={(e) => onSocialChange(idx, "label", e.target.value)} />
                            </div>
                            <div className="w-full sm:flex-1">
                                <FormField label="URL" value={s.url} onChange={(e) => onSocialChange(idx, "url", e.target.value)} />
                            </div>
                            <div className="self-end sm:self-center pt-2 sm:pt-4">
                                <button
                                    type="button"
                                    onClick={() => onRemoveSocial(idx)}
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
        </div>
    );
}
