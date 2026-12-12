import { getPortfolioData } from "@/lib/portfolio";
import Education from "./Education";

export default async function EducationPage() {
    const data = await getPortfolioData();
    return <Education initialItems={data.education} />;
}
