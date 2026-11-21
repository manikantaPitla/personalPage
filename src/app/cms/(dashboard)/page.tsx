import Link from "next/link";
import Image from "next/image";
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
  ExternalLink,
  Images,
  Mail,
  MapPin,
  FileText,
  Globe,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import DashboardCard from "@/components/cms/DashboardCard";
import { DashboardCharts } from "@/components/cms/DashboardCharts";
import { getPortfolioData } from "@/lib/portfolio";

const QUICK_NAV = [
  {
    label: "Profile",
    description: "Personal details, avatar & resume",
    href: "/cms/profile",
    icon: User,
  },
  {
    label: "Hero",
    description: "Headline badges, roles & action buttons",
    href: "/cms/hero",
    icon: Sparkles,
  },
  {
    label: "About",
    description: "Biography description & featured photo",
    href: "/cms/about",
    icon: BookOpen,
  },
  {
    label: "Projects",
    description: "Showcase items & GitHub links",
    href: "/cms/projects",
    icon: FolderKanban,
  },
  {
    label: "Experience",
    description: "Career timeline & achievements",
    href: "/cms/experience",
    icon: Briefcase,
  },
  {
    label: "Education",
    description: "Degrees & academic history",
    href: "/cms/education",
    icon: GraduationCap,
  },
  {
    label: "Skills",
    description: "Categorized technical stack",
    href: "/cms/skills",
    icon: Wrench,
  },
  {
    label: "Media Library",
    description: "Cloudinary images & documents",
    href: "/cms/media",
    icon: Images,
  },
  {
    label: "Contact",
    description: "Form settings & email delivery",
    href: "/cms/contact",
    icon: MessageSquare,
  },
  {
    label: "Settings",
    description: "Theme appearance & visibility",
    href: "/cms/settings",
    icon: Settings,
  },
];

export default async function DashboardPage() {
  const data = await getPortfolioData();
  const { projects, experience, education, skills } = data;

  const totalSkills = skills.reduce((acc, group) => acc + group.skills.length, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
      {/* ── Welcome Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-accent block mb-1">
            Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Welcome back, <span className="text-accent">{data.preferredName}</span>
          </h1>
          <p className="text-text-muted text-xs sm:text-sm mt-1">
            Manage your portfolio content, review live metrics, and configure site settings.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border-custom bg-surface text-xs font-medium text-text-muted">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Site Online</span>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shadow-xs no-underline cursor-pointer"
          >
            <span>View Live Site</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* ── Core Metric Cards ── */}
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

      {/* ── Skills Distribution Chart ── */}
      <DashboardCharts
        skillGroups={skills}
        projectsCount={projects.length}
        experienceCount={experience.length}
        educationCount={education.length}
      />

      {/* ── Quick Navigation Grid ── */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-foreground">Quick Navigation</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Direct shortcuts to edit each section of your portfolio.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {QUICK_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col justify-between p-3.5 rounded-xl border border-border-custom bg-surface hover:border-accent/50 hover:shadow-xs transition-all duration-200 no-underline group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-text-muted group-hover:text-accent group-hover:bg-accent-soft transition-colors">
                    <Icon size={16} />
                  </div>
                  <ArrowRight
                    size={14}
                    className="text-text-muted/40 group-hover:text-accent group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-foreground group-hover:text-accent transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-[11px] text-text-muted mt-0.5 line-clamp-1">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Profile Summary Card ── */}
      <div className="bg-surface border border-border-custom rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border-custom">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-foreground">Profile Summary</h2>
            <p className="text-xs text-text-muted mt-0.5">
              Personal identity details and live contact credentials.
            </p>
          </div>
          <Link
            href="/cms/profile"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-text-muted hover:text-foreground transition-colors no-underline cursor-pointer"
          >
            <span>Edit Profile</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Identity Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-elevated/40 border border-border-custom">
          <div className="flex items-center gap-3">
            {data.avatarUrl ? (
              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-border-custom shrink-0">
                <Image
                  src={data.avatarUrl}
                  alt={data.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-accent-soft text-accent flex items-center justify-center font-bold text-base shrink-0">
                {data.name.charAt(0)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-foreground">{data.name}</span>
                <span className="text-xs text-text-muted font-mono">({data.preferredName})</span>
              </div>
              <p className="text-xs text-text-muted mt-0.5">{data.role}</p>
            </div>
          </div>
          {data.workStatus && (
            <div className="self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-accent-soft text-accent border border-accent/20">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                {data.workStatus}
              </span>
            </div>
          )}
        </div>

        {/* Detail Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg border border-border-custom bg-surface flex items-center gap-2.5">
            <Mail size={15} className="text-text-muted shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[9px] uppercase text-text-muted block">Email</span>
              <span className="font-medium text-foreground truncate block">{data.email}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border-custom bg-surface flex items-center gap-2.5">
            <MapPin size={15} className="text-text-muted shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[9px] uppercase text-text-muted block">Location</span>
              <span className="font-medium text-foreground truncate block">{data.location}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border-custom bg-surface flex items-center gap-2.5">
            <GithubIcon size={15} className="text-text-muted shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[9px] uppercase text-text-muted block">GitHub</span>
              <span className="font-medium text-foreground truncate block">
                @{data.githubUsername}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border-custom bg-surface flex items-center gap-2.5">
            <FileText size={15} className="text-text-muted shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[9px] uppercase text-text-muted block">Resume</span>
              {data.resumeUrl ? (
                <a
                  href={data.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent hover:underline flex items-center gap-1 truncate"
                >
                  <span>View Document</span>
                  <ExternalLink size={11} />
                </a>
              ) : (
                <span className="text-text-muted">Not uploaded</span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border-custom bg-surface flex items-center gap-2.5">
            <Globe size={15} className="text-text-muted shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[9px] uppercase text-text-muted block">Domain</span>
              <a
                href="https://manikantapitla.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-accent transition-colors truncate block"
              >
                manikantapitla.in
              </a>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border-custom bg-surface flex items-center gap-2.5">
            <Globe size={15} className="text-text-muted shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[9px] uppercase text-text-muted block">
                Social Accounts
              </span>
              <span className="font-medium text-foreground">
                {data.socials?.length || 0} connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
