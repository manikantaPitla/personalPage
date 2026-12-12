/**
 * Type-safe Google Analytics 4 (GA4) event tracker.
 * Dispatches custom events to gtag when initialized on window.
 */

export type AnalyticsEvent =
    | { name: "contact_form_submit"; params?: { method?: string } }
    | { name: "resume_download"; params?: { location: "hero" | "navbar" } }
    | { name: "hero_cta_click"; params?: { target: string } }
    | { name: "nav_cta_click"; params?: { label: string } }
    | { name: "nav_link_click"; params: { section: string } }
    | { name: "project_view_live"; params: { project_title: string; url: string } }
    | { name: "project_view_code"; params: { project_title: string; url: string } }
    | { name: "projects_github_click"; params?: Record<string, never> }
    | { name: "github_profile_click"; params?: { username: string } }
    | { name: "github_repo_click"; params: { repo_name: string; url: string } }
    | { name: "github_year_change"; params: { year: string } }
    | { name: "social_click"; params: { platform: string; url: string; location: "hero" | "contact" } }
    | { name: "experience_link_click"; params: { title: string; organization: string; url: string } }
    | { name: "theme_toggle"; params: { theme: "dark" | "light" } };

export function trackEvent<T extends AnalyticsEvent>(event: T): void {
    if (typeof window === "undefined") return;

    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === "function") {
        w.gtag("event", event.name, event.params ?? {});
    }
}
