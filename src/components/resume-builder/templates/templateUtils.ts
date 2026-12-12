import type { ResumeData } from "@/types/resume";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export interface TemplateRenderProps {
    data: ResumeData;
    accentColor: string;
    primaryColor: string;
    fontHeading?: string;
    fontBody?: string;
}

/**
 * Formats YYYY-MM into "Mar 2023". Falls back to the raw string for
 * custom formats like "2023" or "Summer 2022" without ever producing "Invalid Date".
 */
export function formatResumeDate(val: string): string {
    const trimmed = val.trim();
    if (!trimmed) return "";

    const match = /^(\d{4})-(\d{1,2})$/.exec(trimmed);
    if (!match) return trimmed;

    const year = Number(match[1]);
    const monthIdx = Number(match[2]) - 1;
    if (!Number.isFinite(year) || monthIdx < 0 || monthIdx > 11) {
        return trimmed;
    }
    return `${MONTHS[monthIdx]} ${year}`;
}

/** Formats start and end dates consistently across templates. */
export function formatDateRange(start: string, end: string, ongoingLabel = "Present"): string {
    const s = formatResumeDate(start);
    const e = formatResumeDate(end);
    if (s && e) return `${s} – ${e}`;
    if (s) return `${s} – ${ongoingLabel}`;
    return e;
}

/** Splits multiline notes into clean bullet lines, stripping pasted bullet prefixes. */
export function bulletLines(text: string): string[] {
    return text
        .split("\n")
        .map((line) => line.trim().replace(/^([•\-*]\s+)/, ""))
        .filter(Boolean);
}

/** Strips protocol and trailing slashes for compact print-friendly display. */
export function formatDisplayUrl(url: string): string {
    return url
        .trim()
        .replace(/^https?:\/\/(www\.)?/i, "")
        .replace(/\/$/, "");
}

/** Wraps configured DB font name in a safe CSS font-family stack. */
export function resolveFontStack(fontName: string | undefined, serif = false): string {
    const clean = fontName?.trim();
    const base = serif ? "Georgia, 'Times New Roman', serif" : "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif";
    if (!clean) return base;
    return `'${clean.replace(/'/g, "")}', ${base}`;
}

/** Returns true if any meaningful field has been filled by the user. */
export function hasResumeContent(data: ResumeData): boolean {
    const p = data.personal;
    if (
        p.fullName.trim() ||
        p.title.trim() ||
        p.email.trim() ||
        p.phone.trim() ||
        p.location.trim() ||
        p.website.trim() ||
        p.linkedin.trim() ||
        p.github.trim() ||
        p.summary.trim()
    ) {
        return true;
    }
    return data.experience.length > 0 || data.education.length > 0 || data.skillGroups.length > 0 || data.projects.length > 0;
}
