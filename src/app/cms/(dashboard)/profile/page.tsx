import { getPortfolioData } from "@/lib/portfolio";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const data = await getPortfolioData();
  return <ProfileClient initialData={data} />;
}
