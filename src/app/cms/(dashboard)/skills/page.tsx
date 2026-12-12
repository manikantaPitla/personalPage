import { getPortfolioData } from "@/lib/portfolio";
import Skills from "./Skills";

export default async function SkillsPage() {
    const data = await getPortfolioData();
    return <Skills initialGroups={data.skills} />;
}
