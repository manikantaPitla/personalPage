"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Globe, Palette, ShieldCheck } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import { useDirtyState } from "@/hooks/useDirtyState";
import MfaSettingsCard from "@/features/auth/components/MfaSettingsCard";
import type { SiteSectionsVisibility, UnifiedPortfolioData } from "@/features/portfolio/types";
import Appearance from "./Appearance";
import SiteVisibility from "./SiteVisibility";
import SeoAnalytics from "./SeoAnalytics";
import { saveSettings } from "../actions/settings.actions";
import type { SettingsSectionId } from "../types";

const SETTINGS_SECTIONS: ReadonlyArray<{ id: SettingsSectionId; label: string; icon: typeof Palette }> = [
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "site", label: "Site & Socials", icon: Globe },
    { id: "seo", label: "SEO & Analytics", icon: BarChart3 },
    { id: "security", label: "Security", icon: ShieldCheck },
];

export default function SettingsView({
    initialData,
    initialSection = "appearance",
}: {
    initialData: UnifiedPortfolioData;
    initialSection?: SettingsSectionId;
}) {
    const [activeSection, setActiveSection] = useState<SettingsSectionId>(initialSection);

    const [navCtaLabel, setNavCtaLabel] = useState(initialData.config.navCtaLabel);
    const [socials, setSocials] = useState(initialData.socials);
    const [seoTitle, setSeoTitle] = useState(initialData.config.seoTitle);
    const [seoDescription, setSeoDescription] = useState(initialData.config.seoDescription);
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

    const [accentColor, setAccentColor] = useState(initialData.config.appearance.accentColor);
    const [accentColorLight, setAccentColorLight] = useState(initialData.config.appearance.accentColorLight);
    const [defaultTheme, setDefaultTheme] = useState(initialData.config.appearance.defaultTheme);
    const [selectedBodyFont, setSelectedBodyFont] = useState(initialData.config.appearance.fontBody);
    const [selectedMonoFont, setSelectedMonoFont] = useState(initialData.config.appearance.fontMono);
    const [ga4MeasurementId, setGa4MeasurementId] = useState(initialData.config.analytics.ga4MeasurementId);
    const [analyticsEnabled, setAnalyticsEnabled] = useState(initialData.config.analytics.analyticsEnabled);

    const handleSectionChange = (section: SettingsSectionId) => {
        setActiveSection(section);
        if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            url.searchParams.set("tab", section);
            window.history.replaceState(null, "", url.toString());
        }
    };

    const toggleSection = (key: keyof SiteSectionsVisibility) => setSections((prev) => ({ ...prev, [key]: !prev[key] }));
    const addSocial = () => setSocials((prev) => [...prev, { label: "New Platform", url: "https://" }]);
    const removeSocial = (idx: number) => setSocials((prev) => prev.filter((_, i) => i !== idx));
    const handleSocialChange = (idx: number, field: "label" | "url", val: string) =>
        setSocials((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));

    const settingsPayload = useMemo(
        () => ({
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
        }),
        [
            socials,
            navCtaLabel,
            seoTitle,
            seoDescription,
            showResumeButton,
            sections,
            accentColor,
            accentColorLight,
            selectedBodyFont,
            selectedMonoFont,
            defaultTheme,
            ga4MeasurementId,
            analyticsEnabled,
        ]
    );

    const { isDirty, markSaved } = useDirtyState(settingsPayload);

    const handleSave = async () => {
        await saveSettings(settingsPayload);
        markSaved(settingsPayload);
    };

    return (
        <CMSPageLayout
            eyebrow="Settings"
            title="Site Settings"
            description="Theme appearance, section visibility, SEO metadata, and account security."
            hasChanges={isDirty}
            onSave={handleSave}
            hideSaveButton={activeSection === "security"}
        >
            <CMSCard noPadding>
                <div className="px-5 py-3.5 border-b border-border-custom/70 overflow-x-auto">
                    <SegmentedTabs
                        ariaLabel="Settings sections"
                        value={activeSection}
                        onChange={handleSectionChange}
                        className="bg-background/70"
                        items={SETTINGS_SECTIONS.map(({ id, label, icon: Icon }) => ({
                            id,
                            label,
                            icon: <Icon size={14} />,
                        }))}
                    />
                </div>

                <div className="p-5 sm:p-6">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={activeSection}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                        >
                            {activeSection === "appearance" && (
                                <Appearance
                                    defaultTheme={defaultTheme}
                                    onDefaultThemeChange={setDefaultTheme}
                                    accentColor={accentColor}
                                    onAccentColorChange={setAccentColor}
                                    accentColorLight={accentColorLight}
                                    onAccentColorLightChange={setAccentColorLight}
                                    selectedBodyFont={selectedBodyFont}
                                    onBodyFontChange={setSelectedBodyFont}
                                    selectedMonoFont={selectedMonoFont}
                                    onMonoFontChange={setSelectedMonoFont}
                                />
                            )}

                            {activeSection === "site" && (
                                <SiteVisibility
                                    showResumeButton={showResumeButton}
                                    onShowResumeButtonChange={setShowResumeButton}
                                    sections={sections}
                                    onToggleSection={toggleSection}
                                    navCtaLabel={navCtaLabel}
                                    onNavCtaLabelChange={setNavCtaLabel}
                                    socials={socials}
                                    onAddSocial={addSocial}
                                    onRemoveSocial={removeSocial}
                                    onSocialChange={handleSocialChange}
                                />
                            )}

                            {activeSection === "seo" && (
                                <SeoAnalytics
                                    seoTitle={seoTitle}
                                    onSeoTitleChange={setSeoTitle}
                                    seoDescription={seoDescription}
                                    onSeoDescriptionChange={setSeoDescription}
                                    analyticsEnabled={analyticsEnabled}
                                    onAnalyticsEnabledChange={setAnalyticsEnabled}
                                    ga4MeasurementId={ga4MeasurementId}
                                    onGa4MeasurementIdChange={setGa4MeasurementId}
                                />
                            )}

                            {activeSection === "security" && <MfaSettingsCard embedded />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </CMSCard>
        </CMSPageLayout>
    );
}
