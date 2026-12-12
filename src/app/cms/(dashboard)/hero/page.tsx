import HeroEditor from "@/features/portfolio/components/cms/HeroEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function HeroPage() {
    const data = await getPortfolioData();
    return <HeroEditor initialData={data} />;
}
