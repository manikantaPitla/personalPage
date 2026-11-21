import { getPortfolioData } from "@/lib/portfolio";
import SkillsClient from "./SkillsClient";

export default async function SkillsPage() {
  const data = await getPortfolioData();
  return <SkillsClient initialGroups={data.skills} />;
}
