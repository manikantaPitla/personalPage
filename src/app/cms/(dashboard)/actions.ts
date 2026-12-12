"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
    profile,
    hero,
    heroRoles,
    about,
    contact,
    heroStats,
    socialLinks,
    projects,
    experience,
    experienceLinks,
    education,
    skillGroups,
    skills,
    siteConfig,
    resumeTemplates,
} from "@/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { ProjectItem, ExperienceItem, EducationItem, SiteSectionsVisibility } from "@/types/portfolio";

// Strict validation for URLs: disallows javascript:, data:, and vbscript: XSS vectors
const safeUrlSchema = z.string().refine((val) => {
    const trimmed = val.trim();
    if (!trimmed || trimmed === "#" || trimmed.startsWith("/")) return true;
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
    try {
        const parsed = new URL(trimmed);
        return ["http:", "https:", "mailto:"].includes(parsed.protocol);
    } catch {
        return false;
    }
}, "URL must be a valid http, https, mailto link, or relative path.");

const optionalSafeUrlSchema = z
    .string()
    .optional()
    .refine((val) => {
        if (!val) return true;
        const trimmed = val.trim();
        if (!trimmed || trimmed === "#" || trimmed.startsWith("/")) return true;
        if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
        try {
            const parsed = new URL(trimmed);
            return ["http:", "https:", "mailto:"].includes(parsed.protocol);
        } catch {
            return false;
        }
    }, "URL must be a valid http, https, mailto link, or relative path.");

const profileSchema = z.object({
    name: z.string().min(1, "Name is required"),
    preferredName: z.string().min(1, "Preferred name is required"),
    role: z.string().min(1, "Role is required"),
    email: z.string().email("Valid email required"),
    location: z.string().min(1, "Location is required"),
    workStatus: z.string().min(1, "Work status is required"),
    githubUsername: z.string().min(1, "GitHub username is required"),
    logoText: z.string().max(20).optional().default(""),
    resumeUrl: safeUrlSchema,
    avatarUrl: safeUrlSchema,
});

const heroSchema = z.object({
    eyebrow: z.string(),
    experienceBadge: z.string(),
    intro: z.string(),
    primaryCtaLabel: z.string().min(1, "Primary CTA label is required"),
    primaryCtaUrl: safeUrlSchema,
    secondaryCtaLabel: z.string(),
    secondaryCtaUrl: optionalSafeUrlSchema,
    roles: z.array(z.string()),
    stats: z.array(z.object({ value: z.string(), label: z.string() })),
});

const aboutSchema = z.object({
    lead: z.string(),
    content: z.string(),
    contentSecondary: z.string(),
    photoUrl: safeUrlSchema,
});

const contactSchema = z.object({
    eyebrow: z.string(),
    heading: z.string().min(1, "Heading is required"),
    description: z.string(),
    ctaLabel: z.string().min(1, "CTA label is required"),
    footerNote: z.string(),
});

const settingsSchema = z.object({
    socials: z.array(z.object({ label: z.string(), url: safeUrlSchema })),
    navCtaLabel: z.string(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    showResumeButton: z.boolean(),
    sections: z.object({
        about: z.boolean(),
        experience: z.boolean(),
        education: z.boolean(),
        skills: z.boolean(),
        projects: z.boolean(),
        github: z.boolean(),
        contact: z.boolean(),
    }),
    appearance: z.object({
        accentColor: z.string(),
        accentColorLight: z.string(),
        fontBody: z.string(),
        fontMono: z.string(),
        defaultTheme: z.string(),
    }),
    analytics: z.object({
        ga4MeasurementId: z
            .string()
            .trim()
            .refine((val) => !val || /^G-[A-Z0-9]+$/i.test(val), "Measurement ID must be in the format G-XXXXXXXXXX or left empty"),
        analyticsEnabled: z.boolean(),
    }),
});

const projectItemSchema = z.object({
    id: z.string().optional(),
    displayNumber: z.string(),
    title: z.string().min(1, "Title is required"),
    category: z.string(),
    year: z.string(),
    description: z.string().optional(),
    liveUrl: safeUrlSchema,
    githubUrl: safeUrlSchema,
    imageUrl: safeUrlSchema,
    isHidden: z.boolean().optional(),
    sortOrder: z.number().optional(),
});
const projectsListSchema = z.array(projectItemSchema);

const experienceItemSchema = z.object({
    id: z.string().optional(),
    year: z.string(),
    title: z.string().min(1, "Title is required"),
    organization: z.string().min(1, "Organization is required"),
    description: z.string().optional(),
    isHidden: z.boolean().optional(),
    sortOrder: z.number().optional(),
    links: z.array(z.object({ label: z.string(), url: safeUrlSchema })).optional(),
});
const experienceListSchema = z.array(experienceItemSchema);

const educationItemSchema = z.object({
    id: z.string().optional(),
    year: z.string(),
    title: z.string().min(1, "Degree / Title is required"),
    institution: z.string().min(1, "Institution is required"),
    description: z.string().optional(),
    isHidden: z.boolean().optional(),
    sortOrder: z.number().optional(),
});
const educationListSchema = z.array(educationItemSchema);

const skillsGroupSchema = z.object({
    title: z.string().min(1, "Category title is required"),
    skills: z.array(z.string()),
});
const skillsListSchema = z.array(skillsGroupSchema);

async function requireAuth() {
    const session = await getSession();
    if (!session) throw new Error("Unauthorized: Active admin session required.");
    return session;
}

function revalidatePortfolio(...paths: string[]) {
    revalidatePath("/", "layout");
    revalidatePath("/", "page");
    revalidatePath("/");
    for (const p of paths) revalidatePath(p);
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Profile — Identity & Credentials only
// ─────────────────────────────────────────────────────────────────────────────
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
    await requireAuth();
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

    revalidatePortfolio("/cms/profile");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Hero Section
// ─────────────────────────────────────────────────────────────────────────────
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
    await requireAuth();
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

    // Replace roles (atomic multi-row insert)
    await db.delete(heroRoles);
    if (data.roles.length > 0) {
        await db.insert(heroRoles).values(data.roles.map((r, i) => ({ role: r, sortOrder: i })));
    }

    // Replace stats (atomic multi-row insert)
    await db.delete(heroStats);
    if (data.stats.length > 0) {
        await db.insert(heroStats).values(data.stats.map((s, i) => ({ value: s.value, label: s.label, sortOrder: i })));
    }

    revalidatePortfolio("/cms/hero");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. About Section
// ─────────────────────────────────────────────────────────────────────────────
export async function saveAbout(rawData: { lead: string; content: string; contentSecondary: string; photoUrl: string }) {
    await requireAuth();
    const data = aboutSchema.parse(rawData);

    const existing = await db.select().from(about).limit(1);
    if (existing.length > 0) {
        await db.update(about).set(data).where(eq(about.id, existing[0].id));
    } else {
        await db.insert(about).values(data);
    }

    revalidatePortfolio("/cms/about");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Contact Section
// ─────────────────────────────────────────────────────────────────────────────
export async function saveContact(rawData: { eyebrow: string; heading: string; description: string; ctaLabel: string; footerNote: string }) {
    await requireAuth();
    const data = contactSchema.parse(rawData);

    const existing = await db.select().from(contact).limit(1);
    if (existing.length > 0) {
        await db.update(contact).set(data).where(eq(contact.id, existing[0].id));
    } else {
        await db.insert(contact).values(data);
    }

    revalidatePortfolio("/cms/contact");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Projects
// ─────────────────────────────────────────────────────────────────────────────
export async function saveProjectsList(rawList: ProjectItem[]) {
    await requireAuth();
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

    revalidatePortfolio("/cms/projects");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Experience
// ─────────────────────────────────────────────────────────────────────────────
export async function saveExperienceList(rawList: ExperienceItem[]) {
    await requireAuth();
    const experienceList = experienceListSchema.parse(rawList);

    await db.delete(experience); // Cascades to experienceLinks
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

    revalidatePortfolio("/cms/experience");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Education
// ─────────────────────────────────────────────────────────────────────────────
export async function saveEducationList(rawList: EducationItem[]) {
    await requireAuth();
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

    revalidatePortfolio("/cms/education");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Skills
// ─────────────────────────────────────────────────────────────────────────────
export async function saveSkillsList(rawList: { title: string; skills: string[] }[]) {
    await requireAuth();
    const groupsList = skillsListSchema.parse(rawList);

    await db.delete(skillGroups); // Cascades to skills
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

    revalidatePortfolio("/cms/skills");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. Site Settings — Visibility, Nav CTA, SEO, Socials, Appearance & Analytics
// ─────────────────────────────────────────────────────────────────────────────
export async function saveSettings(rawData: {
    socials: { label: string; url: string }[];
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
}) {
    await requireAuth();
    const data = settingsSchema.parse(rawData);

    // Replace social links (atomic multi-row insert)
    await db.delete(socialLinks);
    if (data.socials.length > 0) {
        await db.insert(socialLinks).values(data.socials.map((s, i) => ({ label: s.label, url: s.url, sortOrder: i })));
    }

    // Invalidate browser appearance cache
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

    revalidatePortfolio("/cms/settings");
    return { success: true };
}

// ── Resume Templates ──

export async function getResumeTemplates() {
    await getSession();
    return db.select().from(resumeTemplates).orderBy(resumeTemplates.sortOrder);
}

const resumeTemplateSchema = z.object({
    name: z.string().min(1).max(120),
    slug: z
        .string()
        .min(1)
        .max(80)
        .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens only"),
    description: z.string().max(500).default(""),
    layout: z.enum(["single-column", "two-column"]),
    fontHeading: z.string().max(60).default("Inter"),
    fontBody: z.string().max(60).default("Inter"),
    primaryColor: z.string().max(20).default("#111827"),
    accentColor: z.string().max(20).default("#2563eb"),
    isDefault: z.boolean().default(false),
    isPublished: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
});

export async function createResumeTemplate(raw: unknown) {
    await getSession();
    const data = resumeTemplateSchema.parse(raw);
    const [created] = await db.insert(resumeTemplates).values(data).returning();
    revalidatePath("/cms/templates");
    revalidatePath("/resume-builder");
    return { success: true, id: created.id };
}

export async function updateResumeTemplate(id: number, raw: unknown) {
    await getSession();
    const data = resumeTemplateSchema.parse(raw);
    await db
        .update(resumeTemplates)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(resumeTemplates.id, id));
    revalidatePath("/cms/templates");
    revalidatePath("/resume-builder");
    return { success: true };
}

export async function deleteResumeTemplate(id: number) {
    await getSession();
    await db.delete(resumeTemplates).where(eq(resumeTemplates.id, id));
    revalidatePath("/cms/templates");
    revalidatePath("/resume-builder");
    return { success: true };
}
