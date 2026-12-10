import type { ProjectItem } from "@/types/portfolio";

/** Display numbers are zero-padded and follow the list length, e.g. "07". */
export const displayNumberFor = (count: number): string => String(count + 1).padStart(2, "0");

export const newProject = (existingCount: number): ProjectItem => ({
  displayNumber: displayNumberFor(existingCount),
  title: "New project",
  category: "Full Stack · React · Node.js",
  year: new Date().getFullYear().toString(),
  description:
    "Brief overview of what the application accomplishes and key engineering challenges solved.",
  liveUrl: "https://",
  githubUrl: "https://github.com/",
  imageUrl: "",
  isHidden: false,
});
