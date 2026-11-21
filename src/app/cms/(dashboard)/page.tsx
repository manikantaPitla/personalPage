import Link from "next/link";
import {
  FolderKanban,
  Briefcase,
  GraduationCap,
  Wrench,
  User,
  Sparkles,
  BookOpen,
  MessageSquare,
  Settings,
  ArrowRight,
} from "lucide-react";
import DashboardCard from "@/components/cms/DashboardCard";
import { getPortfolioData } from "@/lib/portfolio";

const QUICK_LINKS = [
  { label: "Profile & Identity", href: "/cms/profile", icon: User },
  { label: "Hero Content", href: "/cms/hero", icon: Sparkles },
  { label: "About Narrative", href: "/cms/about", icon: BookOpen },
  { label: "Contact Copy", href: "/cms/contact", icon: MessageSquare },
  { label: "Manage Projects", href: "/cms/projects", icon: FolderKanban },
  { label: "Work Experience", href: "/cms/experience", icon: Briefcase },
  { label: "Academic History", href: "/cms/education", icon: GraduationCap },
  { label: "Technical Skills", href: "/cms/skills", icon: Wrench },
  { label: "Appearance & Settings", href: "/cms/settings", icon: Settings },
];

export default async function DashboardPage() {
  const data = await getPortfolioData();
  const { projects, experience, education, skills } = data;

  const totalSkills = skills.reduce((acc, group) => acc + group.skills.length, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          Welcome back, <span className="text-accent">{data.preferredName}</span>
        </h1>
        <p className="text-text-muted text-xs sm:text-sm mt-1">
          Manage your portfolio content and configuration from here.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <DashboardCard
          icon={<FolderKanban size={20} />}
          label="Projects"
          value={projects.length}
          href="/cms/projects"
        />
        <DashboardCard
          icon={<Briefcase size={20} />}
          label="Experience"
          value={experience.length}
          href="/cms/experience"
        />
        <DashboardCard
          icon={<GraduationCap size={20} />}
          label="Education"
          value={education.length}
          href="/cms/education"
        />
        <DashboardCard
          icon={<Wrench size={20} />}
          label="Skills"
          value={totalSkills}
          href="/cms/skills"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 bg-surface border border-border-custom rounded-lg text-sm font-medium text-text-muted hover:text-foreground hover:border-accent/40 hover:-translate-y-0.5 transition-all duration-200 no-underline group"
              >
                <Icon size={16} className="text-accent flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                <ArrowRight
                  size={14}
                  className="text-text-muted/50 group-hover:text-accent transition-colors duration-200"
                />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Site Info */}
      <div className="bg-surface border border-border-custom rounded-lg p-5">
        <h2 className="text-lg font-bold text-foreground mb-3">Identity Snapshot</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Legal Name</span>
            <span className="text-foreground font-medium">{data.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Display Name</span>
            <span className="text-foreground font-medium">{data.preferredName}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Email</span>
            <span className="text-foreground font-medium">{data.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Role</span>
            <span className="text-foreground font-medium">{data.role}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Location</span>
            <span className="text-foreground font-medium">{data.location}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Work Status</span>
            <span className="text-accent font-medium">{data.workStatus}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">GitHub</span>
            <span className="text-foreground font-medium">@{data.githubUsername}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
