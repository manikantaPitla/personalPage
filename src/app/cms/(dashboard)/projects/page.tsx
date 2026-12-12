import { getPortfolioData } from "@/lib/portfolio";
import Projects from "./Projects";

export default async function ProjectsPage() {
    const data = await getPortfolioData();
    return <Projects initialProjects={data.projects} />;
}
