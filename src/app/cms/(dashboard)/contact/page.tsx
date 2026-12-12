import { getPortfolioData } from "@/lib/portfolio";
import Contact from "./Contact";

export default async function ContactPage() {
    const data = await getPortfolioData();
    return <Contact initialData={data} />;
}
