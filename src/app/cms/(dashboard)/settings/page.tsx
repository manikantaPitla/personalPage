import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";
import SettingsView from "@/features/settings/components/SettingsView";
import type { SettingsSectionId } from "@/features/settings/types";

const VALID_SECTIONS = new Set<SettingsSectionId>(["appearance", "site", "seo", "security"]);

export default async function SettingsPage({ searchParams }: { searchParams?: Promise<{ tab?: string }> }) {
    const [data, resolvedParams] = await Promise.all([getPortfolioData(), searchParams]);
    const requestedSection = resolvedParams?.tab as SettingsSectionId | undefined;
    const initialSection: SettingsSectionId = requestedSection && VALID_SECTIONS.has(requestedSection) ? requestedSection : "appearance";

    return <SettingsView initialData={data} initialSection={initialSection} />;
}
