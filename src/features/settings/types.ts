import type { SiteSectionsVisibility, SocialLink } from "@/features/portfolio/types";

export type SettingsSectionId = "appearance" | "site" | "seo" | "security";

export interface SettingsUpdatePayload {
    socials: SocialLink[];
    navCtaLabel: string;
    seoTitle: string;
    seoDescription: string;
    showResumeButton: boolean;
    sections: SiteSectionsVisibility;
    appearance: {
        accentColor: string;
        accentColorLight: string;
        fontBody: string;
        fontMono: string;
        defaultTheme: string;
    };
    analytics: {
        ga4MeasurementId: string;
        analyticsEnabled: boolean;
    };
}
