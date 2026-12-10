import type { SiteSectionsVisibility, UnifiedPortfolioData } from "@/types/portfolio";

export interface ContentCheck {
  id: string;
  label: string;
  /** What to do when the check fails. */
  hint: string;
  href: string;
  passed: boolean;
}

const filled = (value: string | undefined): boolean => Boolean(value && value.trim().length > 0);

/** Completeness checks shown on the dashboard. Each one points at the page that fixes it. */
export function getContentChecks(data: UnifiedPortfolioData): ContentCheck[] {
  const { config } = data;
  const analyticsReady =
    !config.analytics.analyticsEnabled || filled(config.analytics.ga4MeasurementId);

  return [
    {
      id: "avatar",
      label: "Profile photo",
      hint: "Upload an avatar so the hero and metadata have a face.",
      href: "/cms/profile",
      passed: filled(data.avatarUrl),
    },
    {
      id: "resume",
      label: "Resume link",
      hint: "Add a resume so visitors can download it.",
      href: "/cms/profile",
      passed: filled(data.resumeUrl),
    },
    {
      id: "intro",
      label: "Hero introduction",
      hint: "Write a short intro for the top of the page.",
      href: "/cms/hero",
      passed: filled(data.hero.intro),
    },
    {
      id: "about",
      label: "About biography",
      hint: "Add your story to the About section.",
      href: "/cms/about",
      passed: filled(data.about.content),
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
      passed: filled(config.seoTitle) && filled(config.seoDescription),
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

export interface SectionVisibilityRow {
  key: keyof SiteSectionsVisibility;
  label: string;
  href: string;
  visible: boolean;
}

const SECTION_META: ReadonlyArray<{
  key: keyof SiteSectionsVisibility;
  label: string;
  href: string;
}> = [
  { key: "about", label: "About", href: "/cms/about" },
  { key: "experience", label: "Experience", href: "/cms/experience" },
  { key: "education", label: "Education", href: "/cms/education" },
  { key: "skills", label: "Skills", href: "/cms/skills" },
  { key: "projects", label: "Projects", href: "/cms/projects" },
  { key: "github", label: "GitHub activity", href: "/cms/profile" },
  { key: "contact", label: "Contact", href: "/cms/contact" },
];

export function getSectionRows(sections: SiteSectionsVisibility): SectionVisibilityRow[] {
  return SECTION_META.map((meta) => ({ ...meta, visible: sections[meta.key] }));
}
