import { Briefcase, ExternalLink, FolderKanban, GraduationCap, Wrench } from "lucide-react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import ContentHealth from "@/features/portfolio/components/dashboard/ContentHealth";
import DashboardCard from "@/features/portfolio/components/dashboard/DashboardCard";
import { DashboardCharts } from "@/features/portfolio/components/dashboard/DashboardCharts";
import ProfileSummary from "@/features/portfolio/components/dashboard/ProfileSummary";
import QuickAccess from "@/features/portfolio/components/dashboard/QuickAccess";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";
import { getPortfolioContentChecks } from "@/features/portfolio/services/content-health";

export default async function DashboardPage() {
    const data = await getPortfolioData();
    const { projects, experience, education, skills } = data;
    const totalSkills = skills.reduce((acc, group) => acc + group.skills.length, 0);

    return (
        <CMSPageLayout
            eyebrow="Overview"
            title={
                <>
                    Welcome back, <span className="text-accent">{data.preferredName}</span>
                </>
            }
            description="Manage your portfolio content, review live metrics, and configure site settings."
            hideSaveButton
            extraActions={
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shadow-xs no-underline cursor-pointer"
                >
                    <span>View Site</span>
                    <ExternalLink size={13} />
                </a>
            }
        >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <DashboardCard icon={<FolderKanban size={20} />} label="Projects" value={projects.length} href="/cms/projects" />
                <DashboardCard icon={<Briefcase size={20} />} label="Experience" value={experience.length} href="/cms/experience" />
                <DashboardCard icon={<GraduationCap size={20} />} label="Education" value={education.length} href="/cms/education" />
                <DashboardCard icon={<Wrench size={20} />} label="Skills" value={totalSkills} href="/cms/skills" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-6">
                    <DashboardCharts skillGroups={skills} />
                    <ProfileSummary data={data} />
                </div>
                <div className="lg:col-span-5 space-y-6">
                    <ContentHealth checks={getPortfolioContentChecks(data)} />
                    <QuickAccess />
                </div>
            </div>
        </CMSPageLayout>
    );
}
