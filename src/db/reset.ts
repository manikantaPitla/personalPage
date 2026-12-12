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
import { envConfig } from "../lib/envConfig";
import * as readline from "node:readline";
import { execSync } from "node:child_process";

async function confirmPrompt(message: string): Promise<boolean> {
    if (process.argv.includes("--yes") || process.argv.includes("-y") || !process.stdin.isTTY) {
        return true;
    }

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    return new Promise((resolve) => {
        rl.question(message, (answer) => {
            rl.close();
            const val = answer.trim().toLowerCase();
            resolve(val === "y" || val === "yes");
        });
    });
}

export async function resetDatabase() {
    console.log("\n🔄 [Database Reset] Initializing database reset...");

    if (!envConfig.database.url) {
        console.error("❌ [Database Reset] DATABASE_URL is not configured in .env.");
        process.exit(1);
    }

    const confirmed = await confirmPrompt("⚠️  Are you sure you want to reset the database? All tables will be wiped and re-seeded. (y/N): ");

    if (!confirmed) {
        console.log("❌ [Database Reset] Operation cancelled.\n");
        process.exit(0);
    }

    console.log("🗑️  [Database Reset] Wiping existing records from all tables...");

    // Delete records in child -> parent order to respect foreign key constraints
    await db.delete(skills);
    await db.delete(skillGroups);
    await db.delete(experienceLinks);
    await db.delete(experience);
    await db.delete(education);
    await db.delete(projects);
    await db.delete(socialLinks);
    await db.delete(heroRoles);
    await db.delete(heroStats);
    await db.delete(hero);
    await db.delete(about);
    await db.delete(contact);
    await db.delete(profile);
    await db.delete(siteConfig);
    await db.delete(adminUsers);
    await db.delete(resumeTemplates);

    console.log("✅ [Database Reset] All tables cleared successfully.");

    // If --wipe-only or --no-seed was passed, stop here
    if (process.argv.includes("--wipe-only") || process.argv.includes("--no-seed")) {
        console.log("🏁 [Database Reset] Database wiped cleanly without re-seeding.\n");
        return;
    }

    console.log("🌱 [Database Reset] Launching seeder to restore initial dataset...\n");

    // Forward flags like --starter or --local if provided
    const forwardArgs = process.argv.slice(2).filter((arg) => !["--yes", "-y", "--wipe-only", "--no-seed"].includes(arg));

    const seedCmd = `npx tsx src/db/seed.ts ${forwardArgs.join(" ")}`.trim();
    execSync(seedCmd, { stdio: "inherit" });
}

resetDatabase().catch((error) => {
    console.error("❌ [Database Reset] Reset failed:", error);
    process.exit(1);
});
