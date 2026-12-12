import ProjectsEditor from "@/features/portfolio/components/cms/ProjectsEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function ProjectsPage() {
    const data = await getPortfolioData();
    return <ProjectsEditor initialProjects={data.projects} />;
}
