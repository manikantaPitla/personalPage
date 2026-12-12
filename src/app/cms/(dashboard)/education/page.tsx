import EducationEditor from "@/features/portfolio/components/cms/EducationEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function EducationPage() {
    const data = await getPortfolioData();
    return <EducationEditor initialItems={data.education} />;
}
