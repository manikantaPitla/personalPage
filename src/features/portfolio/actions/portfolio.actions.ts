"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { about, contact, education, experience, experienceLinks, hero, heroRoles, heroStats, profile, projects, skillGroups, skills } from "@/db/schema";
import { getSession } from "@/features/auth/lib/jwt";
import { revalidatePortfolioSite } from "./revalidation";
import {
    aboutSchema,
    contactSchema,
    educationListSchema,
    experienceListSchema,
    heroSchema,
    profileSchema,
    projectsListSchema,
    skillsListSchema,
} from "../schemas";
import type { EducationItem, ExperienceItem, ProjectItem } from "../types";

async function requireAdminSession() {
    const session = await getSession();
    if (!session) throw new Error("Unauthorized: Active admin session required.");
    return session;
}

export async function saveProfile(rawData: {
    name: string;
    preferredName: string;
    role: string;
    email: string;
    location: string;
    workStatus: string;
    githubUsername: string;
    logoText?: string;
    resumeUrl: string;
    avatarUrl: string;
}) {
    await requireAdminSession();
    const data = profileSchema.parse(rawData);

    const existing = await db.select().from(profile).limit(1);
    if (existing.length > 0) {
        await db
            .update(profile)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(profile.id, existing[0].id));
    } else {
        await db.insert(profile).values(data);
    }

    revalidatePortfolioSite("/cms/profile");
    return { success: true };
}

export async function saveHero(rawData: {
    eyebrow: string;
    experienceBadge: string;
    intro: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    roles: string[];
    stats: { value: string; label: string }[];
}) {
    await requireAdminSession();
    const data = heroSchema.parse(rawData);

    const heroFields = {
        eyebrow: data.eyebrow,
        experienceBadge: data.experienceBadge,
        intro: data.intro,
        primaryCtaLabel: data.primaryCtaLabel,
        primaryCtaUrl: data.primaryCtaUrl,
        secondaryCtaLabel: data.secondaryCtaLabel,
        secondaryCtaUrl: data.secondaryCtaUrl,
    };

    const existing = await db.select().from(hero).limit(1);
    if (existing.length > 0) {
        await db.update(hero).set(heroFields).where(eq(hero.id, existing[0].id));
    } else {
        await db.insert(hero).values(heroFields);
    }

    await db.delete(heroRoles);
    if (data.roles.length > 0) {
        await db.insert(heroRoles).values(data.roles.map((r, i) => ({ role: r, sortOrder: i })));
    }

    await db.delete(heroStats);
    if (data.stats.length > 0) {
        await db.insert(heroStats).values(data.stats.map((s, i) => ({ value: s.value, label: s.label, sortOrder: i })));
    }

    revalidatePortfolioSite("/cms/hero");
    return { success: true };
}

export async function saveAbout(rawData: { lead: string; content: string; contentSecondary: string; photoUrl: string }) {
    await requireAdminSession();
    const data = aboutSchema.parse(rawData);

    const existing = await db.select().from(about).limit(1);
    if (existing.length > 0) {
        await db.update(about).set(data).where(eq(about.id, existing[0].id));
    } else {
        await db.insert(about).values(data);
    }

    revalidatePortfolioSite("/cms/about");
    return { success: true };
}

export async function saveContact(rawData: { eyebrow: string; heading: string; description: string; ctaLabel: string; footerNote: string }) {
    await requireAdminSession();
    const data = contactSchema.parse(rawData);

    const existing = await db.select().from(contact).limit(1);
    if (existing.length > 0) {
        await db.update(contact).set(data).where(eq(contact.id, existing[0].id));
    } else {
        await db.insert(contact).values(data);
    }

    revalidatePortfolioSite("/cms/contact");
    return { success: true };
}

export async function saveProjectsList(rawList: ProjectItem[]) {
    await requireAdminSession();
    const projectsList = projectsListSchema.parse(rawList);

    await db.delete(projects);
    if (projectsList.length > 0) {
        await db.insert(projects).values(
            projectsList.map((p, i) => ({
                displayNumber: p.displayNumber,
                title: p.title,
                category: p.category,
                year: p.year,
                description: p.description || "",
                liveUrl: p.liveUrl,
                githubUrl: p.githubUrl,
                imageUrl: p.imageUrl,
                isHidden: p.isHidden === true,
                sortOrder: i,
            }))
        );
    }

    revalidatePortfolioSite("/cms/projects");
    return { success: true };
}

export async function saveExperienceList(rawList: ExperienceItem[]) {
    await requireAdminSession();
    const experienceList = experienceListSchema.parse(rawList);

    await db.delete(experience);
    for (let i = 0; i < experienceList.length; i++) {
        const item = experienceList[i];
        const [inserted] = await db
            .insert(experience)
            .values({
                year: item.year,
                title: item.title,
                organization: item.organization,
                description: item.description || "",
                isHidden: item.isHidden === true,
                sortOrder: i,
            })
            .returning();

        if (item.links && item.links.length > 0) {
            await db.insert(experienceLinks).values(
                item.links.map((link, j) => ({
                    experienceId: inserted.id,
                    label: link.label,
                    url: link.url,
                    sortOrder: j,
                }))
            );
        }
    }

    revalidatePortfolioSite("/cms/experience");
    return { success: true };
}

export async function saveEducationList(rawList: EducationItem[]) {
    await requireAdminSession();
    const educationList = educationListSchema.parse(rawList);

    await db.delete(education);
    if (educationList.length > 0) {
        await db.insert(education).values(
            educationList.map((item, i) => ({
                year: item.year,
                title: item.title,
                institution: item.institution,
                description: item.description || "",
                isHidden: item.isHidden === true,
                sortOrder: i,
            }))
        );
    }

    revalidatePortfolioSite("/cms/education");
    return { success: true };
}

export async function saveSkillsList(rawList: { title: string; skills: string[] }[]) {
    await requireAdminSession();
    const groupsList = skillsListSchema.parse(rawList);

    await db.delete(skillGroups);
    for (let i = 0; i < groupsList.length; i++) {
        const g = groupsList[i];
        const [inserted] = await db.insert(skillGroups).values({ title: g.title, sortOrder: i }).returning();

        if (g.skills.length > 0) {
            await db.insert(skills).values(
                g.skills.map((skillName, j) => ({
                    skillGroupId: inserted.id,
                    name: skillName,
                    sortOrder: j,
                }))
            );
        }
    }

    revalidatePortfolioSite("/cms/skills");
    return { success: true };
}
