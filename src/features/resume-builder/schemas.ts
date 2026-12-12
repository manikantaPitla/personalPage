import { z } from "zod";

export const resumeTemplateSchema = z.object({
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
