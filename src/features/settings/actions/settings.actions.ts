"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteConfig, socialLinks } from "@/db/schema";
import { getSession } from "@/features/auth/lib/jwt";
import { revalidatePortfolioSite } from "@/features/portfolio/actions/revalidation";
import { settingsSchema } from "../schemas";
import type { SettingsUpdatePayload } from "../types";

export async function saveSettings(rawData: SettingsUpdatePayload) {
    const session = await getSession();
    if (!session) throw new Error("Unauthorized: Active admin session required.");

    const data = settingsSchema.parse(rawData);

    await db.delete(socialLinks);
    if (data.socials.length > 0) {
        await db.insert(socialLinks).values(data.socials.map((s, i) => ({ label: s.label, url: s.url, sortOrder: i })));
    }

    const newVersion = Date.now().toString(36);
    const existing = await db.select().from(siteConfig).limit(1);
    const configUpdate = {
        navCtaLabel: data.navCtaLabel,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        showResumeButton: data.showResumeButton,
        showAbout: data.sections.about,
        showExperience: data.sections.experience,
        showEducation: data.sections.education,
        showSkills: data.sections.skills,
        showProjects: data.sections.projects,
        showGithub: data.sections.github,
        showContact: data.sections.contact,
        accentColor: data.appearance.accentColor,
        accentColorLight: data.appearance.accentColorLight,
        fontBody: data.appearance.fontBody,
        fontMono: data.appearance.fontMono,
        defaultTheme: data.appearance.defaultTheme,
        appearanceVersion: newVersion,
        ga4MeasurementId: data.analytics.ga4MeasurementId,
        analyticsEnabled: data.analytics.analyticsEnabled,
        updatedAt: new Date(),
    };

    if (existing.length > 0) {
        await db.update(siteConfig).set(configUpdate).where(eq(siteConfig.id, existing[0].id));
    } else {
        await db.insert(siteConfig).values(configUpdate);
    }

    revalidatePortfolioSite("/cms/settings");
    return { success: true };
}
