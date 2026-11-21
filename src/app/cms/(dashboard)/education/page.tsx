import { getPortfolioData } from "@/lib/portfolio";
import EducationClient from "./EducationClient";

export default async function EducationPage() {
  const data = await getPortfolioData();
  return <EducationClient initialItems={data.education} />;
}
