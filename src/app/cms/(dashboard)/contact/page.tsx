import { getPortfolioData } from "@/lib/portfolio";
import ContactClient from "./ContactClient";

export default async function ContactPage() {
  const data = await getPortfolioData();
  return <ContactClient initialData={data} />;
}
