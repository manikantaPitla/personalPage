import { getPortfolioData } from "@/lib/portfolio";
import ProjectsClient from "./ProjectsClient";

export default async function ProjectsPage() {
  const data = await getPortfolioData();
  return <ProjectsClient initialProjects={data.projects} />;
}
