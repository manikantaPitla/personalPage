import { db } from "./index";
import {
  adminUsers,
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
} from "./schema";
import { PORTFOLIO_DATA } from "../data/portfolio";
import { hashPassword } from "../lib/auth";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Executing complete database seed into Neon PostgreSQL...");

  // 1. Admin user
  const adminEmail = "admin@manikantapitla.in";
  const existingAdmins = await db.select().from(adminUsers).limit(1);
  if (existingAdmins.length === 0) {
    const passwordHash = await hashPassword("admin123");
    await db.insert(adminUsers).values({
      email: adminEmail,
      passwordHash,
    });
    console.log(`✅ Admin user seeded (${adminEmail})`);
  } else {
    console.log(`ℹ️ Admin user already exists (${adminEmail})`);
  }

  // 2. Profile
  const existingProfile = await db.select().from(profile).limit(1);
  if (existingProfile.length === 0) {
    await db.insert(profile).values({
      name: PORTFOLIO_DATA.name,
      preferredName: PORTFOLIO_DATA.preferredName,
      role: PORTFOLIO_DATA.role,
      email: PORTFOLIO_DATA.email,
      location: PORTFOLIO_DATA.location,
      workStatus: PORTFOLIO_DATA.workStatus,
      avatarUrl: PORTFOLIO_DATA.avatarUrl || "",
      resumeUrl: PORTFOLIO_DATA.resumeUrl,
      githubUsername: PORTFOLIO_DATA.githubUsername,
    });
    console.log("✅ Profile inserted");
  } else {
    await db
      .update(profile)
      .set({
        name: PORTFOLIO_DATA.name,
        preferredName: PORTFOLIO_DATA.preferredName,
        role: PORTFOLIO_DATA.role,
        email: PORTFOLIO_DATA.email,
        location: PORTFOLIO_DATA.location,
        workStatus: PORTFOLIO_DATA.workStatus,
        avatarUrl: PORTFOLIO_DATA.avatarUrl || "",
        resumeUrl: PORTFOLIO_DATA.resumeUrl,
        githubUsername: PORTFOLIO_DATA.githubUsername,
        updatedAt: new Date(),
      })
      .where(eq(profile.id, existingProfile[0].id));
    console.log("✅ Profile updated");
  }

  // 3. Hero & Hero Roles
  const existingHero = await db.select().from(hero).limit(1);
  if (existingHero.length === 0) {
    await db.insert(hero).values({
      eyebrow: PORTFOLIO_DATA.hero.eyebrow,
      experienceBadge: PORTFOLIO_DATA.hero.experienceBadge,
      intro: PORTFOLIO_DATA.hero.intro,
      primaryCtaLabel: PORTFOLIO_DATA.hero.primaryCta.label,
      primaryCtaUrl: PORTFOLIO_DATA.hero.primaryCta.url,
      secondaryCtaLabel: PORTFOLIO_DATA.hero.secondaryCta.label,
      secondaryCtaUrl: PORTFOLIO_DATA.hero.secondaryCta.url,
    });
    console.log("✅ Hero inserted");
  } else {
    await db
      .update(hero)
      .set({
        eyebrow: PORTFOLIO_DATA.hero.eyebrow,
        experienceBadge: PORTFOLIO_DATA.hero.experienceBadge,
        intro: PORTFOLIO_DATA.hero.intro,
        primaryCtaLabel: PORTFOLIO_DATA.hero.primaryCta.label,
        primaryCtaUrl: PORTFOLIO_DATA.hero.primaryCta.url,
        secondaryCtaLabel: PORTFOLIO_DATA.hero.secondaryCta.label,
        secondaryCtaUrl: PORTFOLIO_DATA.hero.secondaryCta.url,
      })
      .where(eq(hero.id, existingHero[0].id));
    console.log("✅ Hero updated");
  }

  await db.delete(heroRoles);
  if (PORTFOLIO_DATA.hero.roles) {
    for (let i = 0; i < PORTFOLIO_DATA.hero.roles.length; i++) {
      await db.insert(heroRoles).values({
        role: PORTFOLIO_DATA.hero.roles[i],
        sortOrder: i,
      });
    }
    console.log(`✅ Hero roles seeded (${PORTFOLIO_DATA.hero.roles.length} roles)`);
  }

  // 4. About
  const existingAbout = await db.select().from(about).limit(1);
  if (existingAbout.length === 0) {
    await db.insert(about).values({
      lead: PORTFOLIO_DATA.about.lead,
      content: PORTFOLIO_DATA.about.content,
      contentSecondary: PORTFOLIO_DATA.about.contentSecondary || "",
      photoUrl: PORTFOLIO_DATA.about.photoUrl || "/mani-dev.png",
    });
    console.log("✅ About inserted");
  } else {
    await db
      .update(about)
      .set({
        lead: PORTFOLIO_DATA.about.lead,
        content: PORTFOLIO_DATA.about.content,
        contentSecondary: PORTFOLIO_DATA.about.contentSecondary || "",
        photoUrl: PORTFOLIO_DATA.about.photoUrl || "/mani-dev.png",
      })
      .where(eq(about.id, existingAbout[0].id));
    console.log("✅ About updated");
  }

  // 5. Contact
  const existingContact = await db.select().from(contact).limit(1);
  if (existingContact.length === 0) {
    await db.insert(contact).values({
      eyebrow: PORTFOLIO_DATA.contact.eyebrow,
      heading: PORTFOLIO_DATA.contact.heading,
      description: PORTFOLIO_DATA.contact.description,
      ctaLabel: PORTFOLIO_DATA.contact.ctaLabel,
      footerNote: PORTFOLIO_DATA.contact.footerNote,
    });
    console.log("✅ Contact inserted");
  } else {
    await db
      .update(contact)
      .set({
        eyebrow: PORTFOLIO_DATA.contact.eyebrow,
        heading: PORTFOLIO_DATA.contact.heading,
        description: PORTFOLIO_DATA.contact.description,
        ctaLabel: PORTFOLIO_DATA.contact.ctaLabel,
        footerNote: PORTFOLIO_DATA.contact.footerNote,
      })
      .where(eq(contact.id, existingContact[0].id));
    console.log("✅ Contact updated");
  }

  // 6. Hero Stats
  await db.delete(heroStats);
  if (PORTFOLIO_DATA.hero.stats) {
    for (let i = 0; i < PORTFOLIO_DATA.hero.stats.length; i++) {
      const s = PORTFOLIO_DATA.hero.stats[i];
      await db.insert(heroStats).values({
        value: s.value,
        label: s.label,
        sortOrder: i,
      });
    }
    console.log(`✅ Hero stats seeded (${PORTFOLIO_DATA.hero.stats.length} stats)`);
  }

  // 7. Social Links
  await db.delete(socialLinks);
  if (PORTFOLIO_DATA.socials) {
    for (let i = 0; i < PORTFOLIO_DATA.socials.length; i++) {
      const s = PORTFOLIO_DATA.socials[i];
      await db.insert(socialLinks).values({
        label: s.label,
        url: s.url,
        sortOrder: i,
      });
    }
    console.log(`✅ Social links seeded (${PORTFOLIO_DATA.socials.length} links)`);
  }

  // 8. Projects
  await db.delete(projects);
  for (let i = 0; i < PORTFOLIO_DATA.projects.length; i++) {
    const p = PORTFOLIO_DATA.projects[i];
    await db.insert(projects).values({
      displayNumber: p.displayNumber,
      title: p.title,
      category: p.category,
      year: p.year,
      description: p.description || "",
      liveUrl: p.liveUrl,
      githubUrl: p.githubUrl,
      imageUrl: p.imageUrl,
      isHidden: false,
      sortOrder: i,
    });
  }
  console.log(`✅ Projects seeded (${PORTFOLIO_DATA.projects.length} projects)`);

  // 9. Work Experience & Links
  await db.delete(experience); // CASCADE deletes experience_links
  for (let i = 0; i < PORTFOLIO_DATA.experience.length; i++) {
    const exp = PORTFOLIO_DATA.experience[i];
    const [insertedExp] = await db
      .insert(experience)
      .values({
        year: exp.year,
        title: exp.title,
        organization: exp.organization,
        description: exp.description,
        isHidden: false,
        sortOrder: i,
      })
      .returning();

    if (exp.links && exp.links.length > 0) {
      for (let j = 0; j < exp.links.length; j++) {
        await db.insert(experienceLinks).values({
          experienceId: insertedExp.id,
          label: exp.links[j].label,
          url: exp.links[j].url,
          sortOrder: j,
        });
      }
    }
  }
  console.log(`✅ Experience seeded (${PORTFOLIO_DATA.experience.length} positions)`);

  // 10. Education
  await db.delete(education);
  for (let i = 0; i < PORTFOLIO_DATA.education.length; i++) {
    const edu = PORTFOLIO_DATA.education[i];
    await db.insert(education).values({
      year: edu.year,
      title: edu.title,
      institution: edu.institution,
      description: edu.description,
      isHidden: false,
      sortOrder: i,
    });
  }
  console.log(`✅ Education seeded (${PORTFOLIO_DATA.education.length} entries)`);

  // 11. Skill Groups & Skills
  await db.delete(skillGroups); // CASCADE deletes skills
  for (let i = 0; i < PORTFOLIO_DATA.skills.length; i++) {
    const g = PORTFOLIO_DATA.skills[i];
    const [insertedGroup] = await db
      .insert(skillGroups)
      .values({
        title: g.title,
        sortOrder: i,
      })
      .returning();

    for (let j = 0; j < g.skills.length; j++) {
      await db.insert(skills).values({
        skillGroupId: insertedGroup.id,
        name: g.skills[j],
        sortOrder: j,
      });
    }
  }
  console.log(`✅ Skill groups & skills seeded (${PORTFOLIO_DATA.skills.length} groups)`);

  // 12. Site Configuration
  const existingConfig = await db.select().from(siteConfig).limit(1);
  const configValues = {
    navCtaLabel: PORTFOLIO_DATA.config.navCtaLabel,
    seoTitle: PORTFOLIO_DATA.config.seoTitle,
    seoDescription: PORTFOLIO_DATA.config.seoDescription,
    showResumeButton: PORTFOLIO_DATA.config.showResumeButton,
    showAbout: PORTFOLIO_DATA.config.sections.about,
    showExperience: PORTFOLIO_DATA.config.sections.experience,
    showEducation: PORTFOLIO_DATA.config.sections.education,
    showSkills: PORTFOLIO_DATA.config.sections.skills,
    showProjects: PORTFOLIO_DATA.config.sections.projects,
    showGithub: PORTFOLIO_DATA.config.sections.github,
    showContact: PORTFOLIO_DATA.config.sections.contact,
    accentColor: PORTFOLIO_DATA.config.appearance.accentColor,
    accentColorLight: PORTFOLIO_DATA.config.appearance.accentColorLight,
    fontBody: PORTFOLIO_DATA.config.appearance.fontBody,
    fontMono: PORTFOLIO_DATA.config.appearance.fontMono,
    defaultTheme: PORTFOLIO_DATA.config.appearance.defaultTheme,
    appearanceVersion: Date.now().toString(36),
    ga4MeasurementId: PORTFOLIO_DATA.config.analytics.ga4MeasurementId,
    analyticsEnabled: PORTFOLIO_DATA.config.analytics.analyticsEnabled,
  };

  if (existingConfig.length === 0) {
    await db.insert(siteConfig).values(configValues);
    console.log("✅ Site configuration inserted");
  } else {
    await db
      .update(siteConfig)
      .set({
        ...configValues,
        updatedAt: new Date(),
      })
      .where(eq(siteConfig.id, existingConfig[0].id));
    console.log("✅ Site configuration updated");
  }

  console.log("🎉 Database seeding complete!");
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
