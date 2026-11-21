import { getPortfolioData } from "@/lib/portfolio";
import HeroClient from "./HeroClient";

export default async function HeroPage() {
  const data = await getPortfolioData();
  return <HeroClient initialData={data} />;
}
