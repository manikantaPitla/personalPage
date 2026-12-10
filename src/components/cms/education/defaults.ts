import type { EducationItem } from "@/types/portfolio";

export const newEducation = (): EducationItem => ({
  year: "2024 – 2026",
  title: "Degree / Certification Title",
  institution: "Institution / University Name",
  description: "<ul><li>Core coursework, specialization, or key milestones</li></ul>",
  isHidden: false,
});
