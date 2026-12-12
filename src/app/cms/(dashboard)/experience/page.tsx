import ExperienceEditor from "@/features/portfolio/components/cms/ExperienceEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function ExperiencePage() {
    const data = await getPortfolioData();
    return <ExperienceEditor initialItems={data.experience} />;
}
