import { Briefcase, ExternalLink, FolderKanban, GraduationCap, Wrench } from "lucide-react";
import PageHeader, { CMS_CONTAINER } from "@/components/cms/PageHeader";
import { buttonStyles } from "@/components/cms/ui/Button";
import ContentHealth from "@/components/cms/dashboard/ContentHealth";
import ProfileSummary from "@/components/cms/dashboard/ProfileSummary";
import SectionVisibility from "@/components/cms/dashboard/SectionVisibility";
import SkillsChart from "@/components/cms/dashboard/SkillsChart";
import StatTile from "@/components/cms/dashboard/StatTile";
import { getContentChecks, getSectionRows } from "@/components/cms/dashboard/content-checks";
import { getPortfolioData } from "@/lib/portfolio";

const hiddenDetail = (hidden: number, total: number): string =>
  total === 0 ? "None yet" : hidden === 0 ? "All visible" : `${hidden} hidden`;

export default async function DashboardPage() {
  const data = await getPortfolioData();
  const { projects, experience, education, skills } = data;

  const skillCount = skills.reduce((total, group) => total + group.skills.length, 0);
  const hiddenProjects = projects.filter((item) => item.isHidden).length;
  const hiddenExperience = experience.filter((item) => item.isHidden).length;
  const hiddenEducation = education.filter((item) => item.isHidden).length;

  return (
    <>
      <PageHeader
        width="wide"
        title={`Welcome back, ${data.preferredName}`}
        description="Review your content and keep the site up to date."
        actions={
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles("primary", "md")}
          >
            <ExternalLink size={14} />
            View live site
          </a>
        }
      />

      <div className={`${CMS_CONTAINER.wide} space-y-5 py-6 pb-16`}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            icon={<FolderKanban size={16} />}
            label="Projects"
            value={projects.length}
            detail={hiddenDetail(hiddenProjects, projects.length)}
            href="/cms/projects"
          />
          <StatTile
            icon={<Briefcase size={16} />}
            label="Experience"
            value={experience.length}
            detail={hiddenDetail(hiddenExperience, experience.length)}
            href="/cms/experience"
          />
          <StatTile
            icon={<GraduationCap size={16} />}
            label="Education"
            value={education.length}
            detail={hiddenDetail(hiddenEducation, education.length)}
            href="/cms/education"
          />
          <StatTile
            icon={<Wrench size={16} />}
            label="Skills"
            value={skillCount}
            detail={`${skills.length} ${skills.length === 1 ? "group" : "groups"}`}
            href="/cms/skills"
          />
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-3">
            <SkillsChart groups={skills} />
            <ProfileSummary data={data} />
          </div>
          <div className="space-y-5 lg:col-span-2">
            <ContentHealth checks={getContentChecks(data)} />
            <SectionVisibility rows={getSectionRows(data.config.sections)} />
          </div>
        </div>
      </div>
    </>
  );
}
