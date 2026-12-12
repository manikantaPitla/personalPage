import { getPortfolioData } from "@/lib/portfolio";
import Hero from "./Hero";

export default async function HeroPage() {
    const data = await getPortfolioData();
    return <Hero initialData={data} />;
}
