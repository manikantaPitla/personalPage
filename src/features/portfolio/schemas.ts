import { z } from "zod";
import { optionalSafeUrlSchema, safeUrlSchema } from "@/lib/validation";

export const profileSchema = z.object({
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

export const heroSchema = z.object({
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

export const aboutSchema = z.object({
    lead: z.string(),
    content: z.string(),
    contentSecondary: z.string(),
    photoUrl: safeUrlSchema,
});

export const contactSchema = z.object({
    eyebrow: z.string(),
    heading: z.string().min(1, "Heading is required"),
    description: z.string(),
    ctaLabel: z.string().min(1, "CTA label is required"),
    footerNote: z.string(),
});

export const projectItemSchema = z.object({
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
export const projectsListSchema = z.array(projectItemSchema);

export const experienceItemSchema = z.object({
    id: z.string().optional(),
    year: z.string(),
    title: z.string().min(1, "Title is required"),
    organization: z.string().min(1, "Organization is required"),
    description: z.string().optional(),
    isHidden: z.boolean().optional(),
    sortOrder: z.number().optional(),
    links: z.array(z.object({ label: z.string(), url: safeUrlSchema })).optional(),
});
export const experienceListSchema = z.array(experienceItemSchema);

export const educationItemSchema = z.object({
    id: z.string().optional(),
    year: z.string(),
    title: z.string().min(1, "Degree / Title is required"),
    institution: z.string().min(1, "Institution is required"),
    description: z.string().optional(),
    isHidden: z.boolean().optional(),
    sortOrder: z.number().optional(),
});
export const educationListSchema = z.array(educationItemSchema);

export const skillsGroupSchema = z.object({
    title: z.string().min(1, "Category title is required"),
    skills: z.array(z.string()),
});
export const skillsListSchema = z.array(skillsGroupSchema);
