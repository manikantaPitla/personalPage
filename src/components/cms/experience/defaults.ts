import type { ExperienceItem } from "@/types/portfolio";

export const newExperience = (): ExperienceItem => ({
  year: "2026 – Present",
  title: "New Role",
  organization: "Company Name",
  description: "<ul><li>Describe key accomplishments and impact here</li></ul>",
  links: [],
  isHidden: false,
});
