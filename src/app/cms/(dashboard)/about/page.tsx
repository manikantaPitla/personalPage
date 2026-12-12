import AboutEditor from "@/features/portfolio/components/cms/AboutEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function AboutPage() {
    const data = await getPortfolioData();
    return <AboutEditor initialData={data} />;
}
