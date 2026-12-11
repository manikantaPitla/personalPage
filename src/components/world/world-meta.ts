import type { WorldData, WorldId } from "./types";

export const WORLD_IDS: WorldId[] = ["about", "experience", "skills", "projects", "contact"];

export const LABELS: Record<WorldId, string> = {
  about: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  contact: "Contact",
};

/** Small line above each panel title, named after its building. */
export const KICKERS: Record<WorldId, string> = {
  about: "The house",
  experience: "The office",
  skills: "The tower",
  projects: "The workshop",
  contact: "The mailbox",
};

/** The sections that are switched on in the CMS. */
export function getEnabledIds({ sections }: WorldData): WorldId[] {
  return WORLD_IDS.filter((id) => {
    if (id === "experience") return sections.experience !== false || sections.education !== false;
    return sections[id] !== false;
  });
}
