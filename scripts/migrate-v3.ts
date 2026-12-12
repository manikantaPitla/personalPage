/**
 * migrate-v3.ts
 * Adds Appearance + Analytics columns to site_config.
 * Safe: uses ADD COLUMN IF NOT EXISTS — idempotent, no data loss.
 */
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
    console.error("❌ DATABASE_URL is not set.");
    process.exit(1);
}
const sql = neon(databaseUrl);

async function migrate() {
    console.log("🔄 Running migration v3: Appearance + Analytics columns...");

    const alterations: string[] = [
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS accent_color varchar(20) NOT NULL DEFAULT '#f97316'",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS accent_color_light varchar(20) NOT NULL DEFAULT '#ea580c'",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS font_body varchar(60) NOT NULL DEFAULT 'Space Grotesk'",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS font_mono varchar(60) NOT NULL DEFAULT 'DM Mono'",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS default_theme varchar(10) NOT NULL DEFAULT 'dark'",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS appearance_version varchar(36) NOT NULL DEFAULT ''",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS ga4_measurement_id varchar(30) NOT NULL DEFAULT ''",
        "ALTER TABLE site_config ADD COLUMN IF NOT EXISTS analytics_enabled boolean NOT NULL DEFAULT true",
    ];

    for (const query of alterations) {
        await sql.query(query);
        const col = query.match(/ADD COLUMN IF NOT EXISTS (\w+)/)?.[1] ?? query;
        console.log(`  ✅ site_config.${col}`);
    }

    // Stamp existing rows with an initial appearance_version so localStorage cache
    // gets populated on first CMS visit after migration.
    const version = Date.now().toString(36);
    await sql`UPDATE site_config SET appearance_version = ${version} WHERE appearance_version = ''`;
    console.log(`  ✅ Stamped appearance_version = "${version}" on existing rows`);

    console.log("🎉 Migration v3 complete.");
}

migrate().catch((err) => {
    console.error("❌ Migration v3 failed:", err);
    process.exit(1);
});
