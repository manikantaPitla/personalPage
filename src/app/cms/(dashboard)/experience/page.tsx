import { getPortfolioData } from "@/lib/portfolio";
import ExperienceClient from "./ExperienceClient";

export default async function ExperiencePage() {
  const data = await getPortfolioData();
  return <ExperienceClient initialItems={data.experience} />;
}
