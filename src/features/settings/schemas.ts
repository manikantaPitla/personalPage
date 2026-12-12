import { z } from "zod";
import { safeUrlSchema } from "@/lib/validation";

export const settingsSchema = z.object({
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
