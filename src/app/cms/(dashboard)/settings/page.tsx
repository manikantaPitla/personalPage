import { getPortfolioData } from "@/lib/portfolio";
import Settings from "./Settings";

export default async function SettingsPage() {
    const data = await getPortfolioData();
    return <Settings initialData={data} />;
}
