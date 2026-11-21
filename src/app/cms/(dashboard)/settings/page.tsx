import { getPortfolioData } from "@/lib/portfolio";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage() {
  const data = await getPortfolioData();
  return <SettingsClient initialData={data} />;
}
