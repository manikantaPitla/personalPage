import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { db } from "./index";
import { resumeTemplates } from "./schema";
import { envConfig } from "../lib/envConfig";
import { STARTER_RESUME_TEMPLATES } from "../data/resumeTemplates";
import * as readline from "node:readline";

// ─────────────────────────────────────────────────────────────────────────────
// db:seed-templates — Seeds ONLY the resume_templates table.
// Safe to run on a live database with existing portfolio data.
// Does NOT touch any other table.
// ─────────────────────────────────────────────────────────────────────────────

async function confirm(message: string): Promise<boolean> {
    if (process.argv.includes("--yes") || process.argv.includes("-y") || !process.stdin.isTTY) {
        return true;
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
        rl.question(message, (answer) => {
            rl.close();
            const v = answer.trim().toLowerCase();
            resolve(v === "y" || v === "yes");
        });
    });
}

async function seedTemplates() {
    console.log("\n🎨 [Template Seeder] Resume templates seeder");
    console.log("────────────────────────────────────────────────────────────");
    console.log("   ⚠️  This script ONLY modifies the resume_templates table.");
    console.log("   ✅  All other portfolio data (profile, projects, etc.) is untouched.");
    console.log("────────────────────────────────────────────────────────────\n");

    // Guard: require DATABASE_URL
    const dbUrl = envConfig.database.url?.trim();
    if (!dbUrl) {
        console.error("❌ [Template Seeder] DATABASE_URL is missing from your .env file.");
        process.exit(1);
    }

    // Check existing rows
    let existing: { id: number; slug: string; name: string }[];
    try {
        existing = await db.select({ id: resumeTemplates.id, slug: resumeTemplates.slug, name: resumeTemplates.name }).from(resumeTemplates);
    } catch (err: unknown) {
        const msg = (err as { message?: string })?.message ?? String(err);
        if (msg.toLowerCase().includes("does not exist") || msg.includes("42P01")) {
            console.error("❌ [Template Seeder] The resume_templates table does not exist in your database.");
            console.error("   👉 Run:  npm run db:push   to create all missing tables first.\n");
        } else {
            console.error("❌ [Template Seeder] Database query failed:", msg);
        }
        process.exit(1);
    }

    // ── Force mode: wipe and re-seed all templates ──────────────────────────────
    if (process.argv.includes("--force")) {
        console.log(`⚠️  --force flag detected.`);
        if (existing.length > 0) {
            console.log(`   This will delete ${existing.length} existing template(s) and re-seed all starters.`);
            const ok = await confirm("   Are you sure? (y/N): ");
            if (!ok) {
                console.log("❌ [Template Seeder] Cancelled.\n");
                process.exit(0);
            }
            await db.delete(resumeTemplates);
            console.log(`   🗑️  Deleted ${existing.length} template(s).`);
        }
        for (const t of STARTER_RESUME_TEMPLATES) {
            await db.insert(resumeTemplates).values(t);
            console.log(`   ✅ Inserted: ${t.name} (${t.slug})`);
        }
        console.log("\n✨ [Template Seeder] Done — all starter templates re-seeded.\n");
        return;
    }

    // ── Default mode: insert only slugs that don't exist yet ───────────────────
    const existingSlugs = new Set(existing.map((r) => r.slug));

    if (existing.length > 0) {
        console.log(`📋 Found ${existing.length} existing template(s):`);
        existing.forEach((r) => console.log(`   • ${r.name} (${r.slug})`));
        console.log();
    }

    const toInsert = STARTER_RESUME_TEMPLATES.filter((t) => !existingSlugs.has(t.slug));

    if (toInsert.length === 0) {
        console.log("⏭️  All starter templates already exist — nothing to insert.");
        console.log("   💡 To reset and re-seed all templates, run:  npm run db:seed-templates -- --force\n");
        return;
    }

    console.log(`🔍 ${toInsert.length} new template(s) to insert:`);
    toInsert.forEach((t) => console.log(`   • ${t.name} (${t.slug})`));
    console.log();

    const ok = await confirm("Proceed? (y/N): ");
    if (!ok) {
        console.log("❌ [Template Seeder] Cancelled.\n");
        process.exit(0);
    }

    for (const t of toInsert) {
        await db.insert(resumeTemplates).values(t);
        console.log(`   ✅ Inserted: ${t.name} (${t.slug})`);
    }

    console.log("\n✨ [Template Seeder] Done.\n");
}

seedTemplates().catch((err: unknown) => {
    console.error("❌ [Template Seeder] Unexpected error:", (err as { message?: string })?.message ?? err);
    process.exit(1);
});
