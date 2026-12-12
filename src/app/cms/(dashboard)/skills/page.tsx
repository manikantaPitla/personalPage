import SkillsEditor from "@/features/portfolio/components/cms/SkillsEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function SkillsPage() {
    const data = await getPortfolioData();
    return <SkillsEditor initialGroups={data.skills} />;
}
