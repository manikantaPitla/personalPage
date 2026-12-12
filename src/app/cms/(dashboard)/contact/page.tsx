import ContactEditor from "@/features/portfolio/components/cms/ContactEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function ContactPage() {
    const data = await getPortfolioData();
    return <ContactEditor initialData={data} />;
}
