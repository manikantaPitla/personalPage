import { getPortfolioData } from "@/lib/portfolio";
import AboutClient from "./AboutClient";

export default async function AboutPage() {
  const data = await getPortfolioData();
  return <AboutClient initialData={data} />;
}
