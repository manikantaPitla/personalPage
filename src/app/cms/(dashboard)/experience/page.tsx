import { getPortfolioData } from "@/lib/portfolio";
import Experience from "./Experience";

export default async function ExperiencePage() {
    const data = await getPortfolioData();
    return <Experience initialItems={data.experience} />;
}
