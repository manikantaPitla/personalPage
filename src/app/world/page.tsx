import type { Metadata } from "next";
import WorldLoader from "@/components/world/WorldLoader";
import { getPortfolioData } from "@/lib/portfolio";
import type { WorldData } from "@/components/world/types";

export const metadata: Metadata = {
  title: "3D World",
  description: "An interactive 3D island with a building for each part of my portfolio.",
};

export default async function WorldPage() {
  const {
    name,
    preferredName,
    role,
    location,
    email,
    socials,
    about,
    experience,
    education,
    skills,
    projects,
    contact,
    githubUsername,
    resumeUrl,
    config,
  } = await getPortfolioData();

  const data: WorldData = {
    name,
    preferredName,
    role,
    location,
    email,
    socials,
    about,
    experience,
    education,
    skills,
    projects,
    contact,
    githubUsername,
    resumeUrl,
    sections: config.sections,
    showResumeButton: config.showResumeButton,
  };

  return <WorldLoader data={data} />;
}
