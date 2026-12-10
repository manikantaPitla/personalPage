import type { SiteSectionsVisibility, UnifiedPortfolioData } from "@/types/portfolio";

/** The buildings on the island. Each one opens one panel. */
export type WorldId = "about" | "experience" | "skills" | "projects" | "contact";

export type WorldData = Pick<
  UnifiedPortfolioData,
  | "name"
  | "preferredName"
  | "role"
  | "location"
  | "email"
  | "socials"
  | "about"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "contact"
  | "githubUsername"
  | "resumeUrl"
> & {
  sections: SiteSectionsVisibility;
  showResumeButton: boolean;
};
