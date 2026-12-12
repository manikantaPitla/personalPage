import type { UnifiedPortfolioData } from "@/types/portfolio";

export interface ContentCheck {
    id: string;
    label: string;
    hint: string;
    href: string;
    passed: boolean;
}

const isFilled = (value: string | undefined): boolean => Boolean(value && value.trim().length > 0);

const hasRichText = (value: string | undefined): boolean => Boolean(value && value.replace(/<[^>]*>/g, "").trim().length > 0);

export function getContentChecks(data: UnifiedPortfolioData): ContentCheck[] {
    const { config } = data;
    const analyticsReady = !config.analytics.analyticsEnabled || isFilled(config.analytics.ga4MeasurementId);

    return [
        {
            id: "avatar",
            label: "Profile photo",
            hint: "Upload an avatar so the hero and metadata have a face.",
            href: "/cms/profile",
            passed: isFilled(data.avatarUrl),
        },
        {
            id: "resume",
            label: "Resume link",
            hint: "Add a resume so visitors can download it.",
            href: "/cms/profile",
            passed: isFilled(data.resumeUrl),
        },
        {
            id: "intro",
            label: "Hero introduction",
            hint: "Write a short intro for the top of the page.",
            href: "/cms/hero",
            passed: isFilled(data.hero.intro),
        },
        {
            id: "about",
            label: "About biography",
            hint: "Add your story to the About section.",
            href: "/cms/about",
            passed: hasRichText(data.about.content),
        },
        {
            id: "projects",
            label: "At least one visible project",
            hint: "Publish a project to showcase your work.",
            href: "/cms/projects",
            passed: data.projects.some((project) => !project.isHidden),
        },
        {
            id: "seo",
            label: "Search title and description",
            hint: "Set both so search results and link previews look right.",
            href: "/cms/settings",
            passed: isFilled(config.seoTitle) && isFilled(config.seoDescription),
        },
        {
            id: "analytics",
            label: "Analytics configured",
            hint: "Analytics is on but the GA4 measurement ID is empty.",
            href: "/cms/settings",
            passed: analyticsReady,
        },
    ];
}
