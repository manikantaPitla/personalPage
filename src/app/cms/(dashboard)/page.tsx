"use client";

import Link from "next/link";
import {
  FolderKanban,
  Briefcase,
  GraduationCap,
  Wrench,
  User,
  Settings,
  ArrowRight,
} from "lucide-react";
import DashboardCard from "@/components/cms/DashboardCard";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const QUICK_LINKS = [
  { label: "Edit Profile", href: "/cms/profile", icon: User },
  { label: "Manage Experience", href: "/cms/experience", icon: Briefcase },
  { label: "Manage Education", href: "/cms/education", icon: GraduationCap },
  { label: "Manage Skills", href: "/cms/skills", icon: Wrench },
  { label: "Manage Projects", href: "/cms/projects", icon: FolderKanban },
  { label: "Site Settings", href: "/cms/settings", icon: Settings },
];

export default function DashboardPage() {
  const { projects, experience, education, skills } = PORTFOLIO_DATA;

  const totalSkills = skills.reduce((acc, group) => acc + group.skills.length, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          Welcome back, <span className="text-accent">{PORTFOLIO_DATA.shortName}</span>
        </h1>
        <p className="text-text-muted text-xs sm:text-sm mt-1">
          Manage your portfolio content from here.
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
        <h2 className="text-lg font-bold text-foreground mb-3">Site Info</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Name</span>
            <span className="text-foreground font-medium">{PORTFOLIO_DATA.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Role</span>
            <span className="text-foreground font-medium">{PORTFOLIO_DATA.role}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Email</span>
            <span className="text-foreground font-medium">{PORTFOLIO_DATA.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border-custom">
            <span className="text-text-muted">Location</span>
            <span className="text-foreground font-medium">{PORTFOLIO_DATA.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

