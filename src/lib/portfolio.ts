import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { serverConfig } from "@/lib/config";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import {
  profile,
  hero,
  heroRoles,
  about,
  contact,
  heroStats,
  socialLinks,
  projects,
  experience,
  experienceLinks,
  education,
  skillGroups,
  skills,
  siteConfig,
} from "@/db/schema";
import type {
  UnifiedPortfolioData,
  ProjectItem,
  ExperienceItem,
  EducationItem,
  SkillGroup,
} from "@/types/portfolio";
import { asc } from "drizzle-orm";

/**
 * Fetch portfolio data directly from Neon database with zero-waterfall batching.
 * Cached via unstable_cache and instantly purged via revalidateTag('portfolio').
 * Includes safe fallback to PORTFOLIO_DATA to ensure builds succeed when DATABASE_URL is missing in build environment.
 */
export const getPortfolioData = unstable_cache(
  async (): Promise<UnifiedPortfolioData> => {
    try {
      if (!serverConfig.databaseUrl || serverConfig.databaseUrl.includes("dummy")) {
        console.warn(
          "[Portfolio Data] DATABASE_URL is not configured. Falling back to static PORTFOLIO_DATA."
        );
        return PORTFOLIO_DATA;
      }

      const [
        profileRows,
        heroRows,
        heroRolesRows,
        aboutRows,
        contactRows,
        statsRows,
        socialsRows,
        projectRows,
        experienceRows,
        experienceLinksRows,
        educationRows,
        skillGroupRows,
        skillRows,
        configRows,
      ] = await Promise.all([
        db.select().from(profile).limit(1),
        db.select().from(hero).limit(1),
        db.select().from(heroRoles).orderBy(asc(heroRoles.sortOrder)),
        db.select().from(about).limit(1),
        db.select().from(contact).limit(1),
        db.select().from(heroStats).orderBy(asc(heroStats.sortOrder)),
        db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder)),
        db.select().from(projects).orderBy(asc(projects.sortOrder)),
        db.select().from(experience).orderBy(asc(experience.sortOrder)),
        db.select().from(experienceLinks).orderBy(asc(experienceLinks.sortOrder)),
        db.select().from(education).orderBy(asc(education.sortOrder)),
        db.select().from(skillGroups).orderBy(asc(skillGroups.sortOrder)),
        db.select().from(skills).orderBy(asc(skills.sortOrder)),
        db.select().from(siteConfig).limit(1),
      ]);

      if (
        profileRows.length === 0 ||
        heroRows.length === 0 ||
        aboutRows.length === 0 ||
        contactRows.length === 0 ||
        configRows.length === 0
      ) {
        console.warn(
          "[Portfolio Data] Database tables not seeded. Falling back to static PORTFOLIO_DATA."
        );
        return PORTFOLIO_DATA;
      }

      const p = profileRows[0];
      const h = heroRows[0];
      const a = aboutRows[0];
      const c = contactRows[0];
      const cfg = configRows[0];

      // Assemble skills grouped by skill_groups
      const assembledSkills: SkillGroup[] = skillGroupRows.map((group) => ({
        title: group.title,
        skills: skillRows.filter((sk) => sk.skillGroupId === group.id).map((sk) => sk.name),
      }));

      const assembledProjects: ProjectItem[] = projectRows.map((proj) => ({
        displayNumber: proj.displayNumber,
        title: proj.title,
        category: proj.category,
        year: proj.year,
        description: proj.description,
        liveUrl: proj.liveUrl,
        githubUrl: proj.githubUrl,
        imageUrl: proj.imageUrl,
        isHidden: proj.isHidden,
      }));

      const assembledExperience: ExperienceItem[] = experienceRows.map((exp) => ({
        year: exp.year,
        title: exp.title,
        organization: exp.organization,
        description: exp.description,
        links: experienceLinksRows
          .filter((l) => l.experienceId === exp.id)
          .map((l) => ({ label: l.label, url: l.url })),
        isHidden: exp.isHidden,
      }));

      const assembledEducation: EducationItem[] = educationRows.map((edu) => ({
        year: edu.year,
        title: edu.title,
        institution: edu.institution,
        description: edu.description,
        isHidden: edu.isHidden,
      }));

      return {
        name: p.name,
        preferredName: p.preferredName,
        role: p.role,
        email: p.email,
        location: p.location,
        workStatus: p.workStatus,
        githubUsername: p.githubUsername,
        resumeUrl: p.resumeUrl,
        avatarUrl: p.avatarUrl,
        socials: socialsRows.map((s) => ({ label: s.label, url: s.url })),
        hero: {
          eyebrow: h.eyebrow,
          experienceBadge: h.experienceBadge,
          roles: heroRolesRows.map((r) => r.role),
          intro: h.intro,
          primaryCta: { label: h.primaryCtaLabel, url: h.primaryCtaUrl },
          secondaryCta: { label: h.secondaryCtaLabel, url: h.secondaryCtaUrl },
          stats: statsRows.map((st) => ({ value: st.value, label: st.label })),
        },
        about: {
          lead: a.lead,
          content: a.content,
          contentSecondary: a.contentSecondary || "",
          photoUrl: a.photoUrl,
        },
        contact: {
          eyebrow: c.eyebrow,
          heading: c.heading,
          description: c.description,
          ctaLabel: c.ctaLabel,
          footerNote: c.footerNote || "",
        },
        projects: assembledProjects,
        experience: assembledExperience,
        education: assembledEducation,
        skills: assembledSkills,
        config: {
          navCtaLabel: cfg.navCtaLabel,
          seoTitle: cfg.seoTitle,
          seoDescription: cfg.seoDescription,
          showResumeButton: cfg.showResumeButton,
          sections: {
            about: cfg.showAbout,
            experience: cfg.showExperience,
            education: cfg.showEducation,
            skills: cfg.showSkills,
            projects: cfg.showProjects,
            github: cfg.showGithub,
            contact: cfg.showContact,
          },
          appearance: {
            accentColor: cfg.accentColor,
            accentColorLight: cfg.accentColorLight,
            fontBody: cfg.fontBody,
            fontMono: cfg.fontMono,
            defaultTheme: cfg.defaultTheme as "dark" | "light" | "system",
            appearanceVersion: cfg.appearanceVersion,
          },
          analytics: {
            ga4MeasurementId: cfg.ga4MeasurementId,
            analyticsEnabled: cfg.analyticsEnabled,
          },
        },
      };
    } catch (error) {
      console.error("[Portfolio Data] Database connection error during fetch:", error);
      console.warn(
        "[Portfolio Data] Returning fallback PORTFOLIO_DATA to ensure static page build succeeds."
      );
      return PORTFOLIO_DATA;
    }
  },
  ["portfolio-data"],
  { tags: ["portfolio"] }
);
