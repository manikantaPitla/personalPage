import { getPortfolioData } from "@/lib/portfolio";
import Profile from "./Profile";

export default async function ProfilePage() {
    const data = await getPortfolioData();
    return <Profile initialData={data} />;
}
