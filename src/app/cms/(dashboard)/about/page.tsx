import { getPortfolioData } from "@/lib/portfolio";
import About from "./About";

export default async function AboutPage() {
    const data = await getPortfolioData();
    return <About initialData={data} />;
}
