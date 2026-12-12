import ProfileEditor from "@/features/portfolio/components/cms/ProfileEditor";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export default async function ProfilePage() {
    const data = await getPortfolioData();
    return <ProfileEditor initialData={data} />;
}
