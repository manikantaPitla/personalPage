import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { db } from "./index";
import {
    adminUsers,
    profile,
    hero,
    heroRoles,
    heroStats,
    about,
    contact,
    socialLinks,
    projects,
    experience,
    experienceLinks,
    education,
    skillGroups,
    skills,
    siteConfig,
    resumeTemplates,
} from "./schema";
import { PORTFOLIO_DATA as starterData } from "../data/portfolio";
import { STARTER_RESUME_TEMPLATES } from "../data/resumeTemplates";
import { hashPassword } from "../features/auth/lib/jwt";
import { envConfig } from "../lib/envConfig";
import { eq } from "drizzle-orm";
import * as fs from "node:fs";
import * as path from "node:path";
import * as readline from "node:readline";

async function loadLocalDataset(): Promise<typeof starterData> {
    const localSpecifier = "../data/portfolio.local";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const localModule: any = await import(localSpecifier);
    return localModule.PORTFOLIO_DATA;
}

async function selectDataset() {
    const localFilePath = path.resolve(__dirname, "../data/portfolio.local.ts");
    const localExists = fs.existsSync(localFilePath);

    if (!localExists) {
        console.log("📦 [Dataset] Using starter template (src/data/portfolio.ts)");
        console.log("   💡 Note: Update src/data/portfolio.ts with your details, or edit content anytime via /cms");
        return starterData;
    }

    // CLI flag overrides
    if (process.argv.includes("--starter")) {
        console.log("📦 [Dataset] Flag --starter detected: Using starter template (src/data/portfolio.ts)");
        console.log("   💡 Note: Update src/data/portfolio.ts with your details, or edit content anytime via /cms");
        return starterData;
    }
    if (process.argv.includes("--local") || !process.stdin.isTTY) {
        console.log("📁 [Dataset] Using local personal dataset (src/data/portfolio.local.ts)");
        return loadLocalDataset();
    }

    // Interactive prompt
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    return new Promise((resolve) => {
        console.log("Found local personal dataset (portfolio.local.ts):");
        console.log("  [1] Personal dataset (portfolio.local.ts) [Default]");
        console.log("  [2] Open-source starter template (portfolio.ts)");

        rl.question("\nSelect dataset to seed (1/2, default 1): ", async (answer) => {
            rl.close();
            const choice = answer.trim();
            if (choice === "2") {
                console.log("📦 [Dataset] Selected starter template (src/data/portfolio.ts)\n");
                resolve(starterData);
            } else {
                console.log("📁 [Dataset] Selected local personal dataset (src/data/portfolio.local.ts)\n");
                const data = await loadLocalDataset();
                resolve(data);
            }
        });
    });
}

async function seed() {
    console.log("🌱 [Database Seeder] Initializing Neon PostgreSQL seed...");
    console.log("────────────────────────────────────────────────────────────");

    // Validate DATABASE_URL before running any queries
    const dbUrl = envConfig.database.url.trim();
    if (!dbUrl) {
        console.error("❌ [Database Seeder] Missing DATABASE_URL in environment.");
        console.error("   Please ensure DATABASE_URL is defined in your .env file.");
        console.error('   Example: DATABASE_URL="postgresql://user:password@endpoint.neon.tech/neondb?sslmode=require"');
        process.exit(1);
    }

    // Select dataset first (Interactive or automated fallback)
    const PORTFOLIO_DATA = (await selectDataset()) as typeof starterData;
    console.log("────────────────────────────────────────────────────────────");

    // 1. Admin user from environment configuration
    const adminEmail = envConfig.auth.adminEmail.trim().toLowerCase();
    const adminPassword = envConfig.auth.adminPassword.trim();

    if (!adminEmail || !adminPassword) {
        console.warn("[1/11]  Admin Account    : ⚠️ Skipped (ADMIN_EMAIL or ADMIN_PASSWORD missing in .env)");
    } else {
        const existingAdmins = await db.select().from(adminUsers).where(eq(adminUsers.email, adminEmail)).limit(1);

        const passwordHash = await hashPassword(adminPassword);
        if (existingAdmins.length === 0) {
            await db.insert(adminUsers).values({
                email: adminEmail,
                passwordHash,
            });
        } else {
            await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.id, existingAdmins[0].id));
        }
        console.log(`[1/11]  Admin Account    : ✅ Seeded admin account (${adminEmail})`);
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
            logoText: PORTFOLIO_DATA.logoText || "",
        });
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
                logoText: PORTFOLIO_DATA.logoText || "",
                updatedAt: new Date(),
            })
            .where(eq(profile.id, existingProfile[0].id));
    }
    console.log(`[2/11]  Profile          : ✅ Seeded profile (${PORTFOLIO_DATA.name} · ${PORTFOLIO_DATA.role})`);

    // 3. Hero Section (Headline, CTAs, Roles, Metric Stats)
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
    }

    await db.delete(heroRoles);
    if (PORTFOLIO_DATA.hero.roles) {
        for (let i = 0; i < PORTFOLIO_DATA.hero.roles.length; i++) {
            await db.insert(heroRoles).values({
                role: PORTFOLIO_DATA.hero.roles[i],
                sortOrder: i,
            });
        }
    }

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
    }
    const roleCount = PORTFOLIO_DATA.hero.roles?.length || 0;
    const statCount = PORTFOLIO_DATA.hero.stats?.length || 0;
    console.log(`[3/11]  Hero Section     : ✅ Seeded headline, ${roleCount} roles, ${statCount} stats`);

    // 4. About Section
    const existingAbout = await db.select().from(about).limit(1);
    if (existingAbout.length === 0) {
        await db.insert(about).values({
            lead: PORTFOLIO_DATA.about.lead,
            content: PORTFOLIO_DATA.about.content,
            contentSecondary: PORTFOLIO_DATA.about.contentSecondary || "",
            photoUrl: PORTFOLIO_DATA.about.photoUrl || "",
        });
    } else {
        await db
            .update(about)
            .set({
                lead: PORTFOLIO_DATA.about.lead,
                content: PORTFOLIO_DATA.about.content,
                contentSecondary: PORTFOLIO_DATA.about.contentSecondary || "",
                photoUrl: PORTFOLIO_DATA.about.photoUrl || "",
            })
            .where(eq(about.id, existingAbout[0].id));
    }
    console.log("[4/11]  About Section    : ✅ Seeded bio content and photo");

    // 5. Contact Section
    const existingContact = await db.select().from(contact).limit(1);
    if (existingContact.length === 0) {
        await db.insert(contact).values({
            eyebrow: PORTFOLIO_DATA.contact.eyebrow,
            heading: PORTFOLIO_DATA.contact.heading,
            description: PORTFOLIO_DATA.contact.description,
            ctaLabel: PORTFOLIO_DATA.contact.ctaLabel,
            footerNote: PORTFOLIO_DATA.contact.footerNote,
        });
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
    }
    console.log("[5/11]  Contact Section  : ✅ Seeded heading, description, and footer note");

    // 6. Social Links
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
    }
    console.log(`[6/11]  Social Links     : ✅ Seeded ${PORTFOLIO_DATA.socials.length} social profiles`);

    // 7. Projects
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
    console.log(`[7/11]  Projects         : ✅ Seeded ${PORTFOLIO_DATA.projects.length} project items`);

    // 8. Work Experience & Links
    await db.delete(experience);
    let totalExperienceLinks = 0;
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
            totalExperienceLinks += exp.links.length;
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
    console.log(`[8/11]  Work Experience  : ✅ Seeded ${PORTFOLIO_DATA.experience.length} career positions (${totalExperienceLinks} links)`);

    // 9. Education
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
    console.log(`[9/11]  Education        : ✅ Seeded ${PORTFOLIO_DATA.education.length} academic qualifications`);

    // 10. Skill Groups & Skills
    await db.delete(skillGroups);
    let totalSkillsCount = 0;
    for (let i = 0; i < PORTFOLIO_DATA.skills.length; i++) {
        const g = PORTFOLIO_DATA.skills[i];
        const [insertedGroup] = await db
            .insert(skillGroups)
            .values({
                title: g.title,
                sortOrder: i,
            })
            .returning();

        totalSkillsCount += g.skills.length;
        for (let j = 0; j < g.skills.length; j++) {
            await db.insert(skills).values({
                skillGroupId: insertedGroup.id,
                name: g.skills[j],
                sortOrder: j,
            });
        }
    }
    console.log(`[10/11] Skills & Toolkit : ✅ Seeded ${PORTFOLIO_DATA.skills.length} categories (${totalSkillsCount} total skills)`);

    // 11. Site Configuration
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
    } else {
        await db
            .update(siteConfig)
            .set({
                ...configValues,
                updatedAt: new Date(),
            })
            .where(eq(siteConfig.id, existingConfig[0].id));
    }
    console.log("[11/11] Site Config      : ✅ Seeded theme, accent colors, and section visibility");

    // 12. Resume Templates
    const existingTemplates = await db.select().from(resumeTemplates).limit(1);
    if (existingTemplates.length === 0) {
        await db.insert(resumeTemplates).values([...STARTER_RESUME_TEMPLATES]);
        console.log("[12/12] Resume Templates : ✅ Seeded 3 starter templates (Modern, Classic, Minimal)");
    } else {
        console.log("[12/12] Resume Templates : ⏭️  Skipped (templates already exist)");
    }

    console.log("────────────────────────────────────────────────────────────");
    console.log("✨ [Database Seeder] Database seeding completed successfully!");
}

seed().catch((err: unknown) => {
    console.log("────────────────────────────────────────────────────────────");
    const errorObj = err as {
        message?: string;
        code?: string;
        cause?: { message?: string; code?: string };
    };
    const message = errorObj?.message || String(err);
    const causeMessage = errorObj?.cause?.message || "";
    const combined = `${message} ${causeMessage}`.toLowerCase();

    if ((combined.includes("relation") && combined.includes("does not exist")) || errorObj?.code === "42P01") {
        console.error("❌ [Database Seeder] Database tables not found.");
        console.error("   The required database schema has not been pushed yet.");
        console.error("   👉 Please run: npx drizzle-kit push\n");
    } else if (combined.includes("not a valid url") || combined.includes("connection string")) {
        console.error("❌ [Database Seeder] Invalid DATABASE_URL connection string.");
        console.error("   Please verify your DATABASE_URL in the .env file.\n");
    } else if (combined.includes("password authentication failed") || combined.includes("tenant") || combined.includes("enotfound")) {
        console.error("❌ [Database Seeder] Database connection failed.");
        console.error("   Could not authenticate or connect to Neon PostgreSQL.");
        console.error("   Please check your network and database credentials in .env.\n");
    } else {
        console.error("❌ [Database Seeder] Seeding failed with error:");
        console.error(`   ${message}\n`);
    }
    process.exit(1);
});
