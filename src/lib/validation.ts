import { z } from "zod";

export const safeUrlSchema = z.string().refine((val) => {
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

export const optionalSafeUrlSchema = z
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
