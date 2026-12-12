import { neon } from "@neondatabase/serverless";

async function runMigration() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        console.error("❌ DATABASE_URL is not set.");
        process.exit(1);
    }

    const sql = neon(databaseUrl);
    console.log("🚀 Starting database schema migration to V2...");

    // Helper to check if a table exists
    async function tableExists(table: string): Promise<boolean> {
        const res = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = ${table}
      ) as exists;
    `;
        return Boolean(res[0]?.exists);
    }

    // Helper to check if a column exists
    async function columnExists(table: string, column: string): Promise<boolean> {
        const res = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = ${table} 
        AND column_name = ${column}
      ) as exists;
    `;
        return Boolean(res[0]?.exists);
    }

    // ── 1. PROFILE TABLE MIGRATION ──
    console.log("📦 Migrating profile table...");
    try {
        if (await columnExists("profile", "short_name")) {
            if (!(await columnExists("profile", "preferred_name"))) {
                await sql`ALTER TABLE profile ADD COLUMN preferred_name VARCHAR(60);`;
                await sql`UPDATE profile SET preferred_name = short_name;`;
                await sql`ALTER TABLE profile ALTER COLUMN preferred_name SET NOT NULL;`;
                console.log("  ✅ Copied short_name -> preferred_name");
            }
            await sql`ALTER TABLE profile DROP COLUMN IF EXISTS short_name;`;
        }

        if (await columnExists("profile", "availability")) {
            if (!(await columnExists("profile", "work_status"))) {
                await sql`ALTER TABLE profile ADD COLUMN work_status VARCHAR(120);`;
                await sql`UPDATE profile SET work_status = availability;`;
                await sql`ALTER TABLE profile ALTER COLUMN work_status SET NOT NULL;`;
                console.log("  ✅ Copied availability -> work_status");
            }
            await sql`ALTER TABLE profile DROP COLUMN IF EXISTS availability;`;
        }

        await sql`ALTER TABLE profile DROP COLUMN IF EXISTS initials;`;
        console.log("  ✅ Dropped initials from profile");
    } catch (err) {
        console.warn("  ⚠️ Profile migration step warning:", err);
    }

    // ── 2. SITE_CONFIG TABLE (from site_settings + profile) ──
    console.log("📦 Migrating site_config table...");
    try {
        await sql`
      CREATE TABLE IF NOT EXISTS site_config (
        id SERIAL PRIMARY KEY,
        nav_cta_label VARCHAR(60) NOT NULL DEFAULT 'Let''s Talk',
        seo_title VARCHAR(255) NOT NULL DEFAULT 'Manikanta Pitla — Software Engineer',
        seo_description TEXT NOT NULL DEFAULT 'Manikanta Pitla is a Software Engineer based in Hyderabad, specializing in building production web and mobile apps using React, React Native, Next.js, and TypeScript.',
        show_resume_button BOOLEAN NOT NULL DEFAULT true,
        show_about BOOLEAN NOT NULL DEFAULT true,
        show_experience BOOLEAN NOT NULL DEFAULT true,
        show_education BOOLEAN NOT NULL DEFAULT true,
        show_skills BOOLEAN NOT NULL DEFAULT true,
        show_projects BOOLEAN NOT NULL DEFAULT true,
        show_github BOOLEAN NOT NULL DEFAULT true,
        show_contact BOOLEAN NOT NULL DEFAULT true,
        updated_at TIMESTAMP NOT NULL DEFAULT now()
      );
    `;

        // Populate site_config if empty
        const configRows = await sql`SELECT id FROM site_config LIMIT 1;`;
        if (configRows.length === 0) {
            let navCta = "Let's Talk";
            let sTitle = "Manikanta Pitla — Software Engineer";
            let sDesc =
                "Manikanta Pitla is a Software Engineer based in Hyderabad, specializing in building production web and mobile apps using React, React Native, Next.js, and TypeScript.";

            if (await columnExists("profile", "nav_cta_label")) {
                const pRows = await sql`SELECT nav_cta_label, site_title, site_description FROM profile LIMIT 1;`;
                if (pRows[0]) {
                    navCta = pRows[0].nav_cta_label || navCta;
                    sTitle = pRows[0].site_title || sTitle;
                    sDesc = pRows[0].site_description || sDesc;
                }
            }

            let showResume = true;
            let showAbout = true;
            let showExperience = true;
            let showEducation = true;
            let showSkills = true;
            let showProjects = true;
            let showGithub = true;
            let showContact = true;

            if (await tableExists("site_settings")) {
                const sRows = await sql`SELECT * FROM site_settings LIMIT 1;`;
                if (sRows[0]) {
                    showResume = sRows[0].show_resume_button ?? true;
                    const vis = sRows[0].sections_visibility || {};
                    showAbout = vis.about ?? true;
                    showExperience = vis.experience ?? true;
                    showEducation = vis.education ?? true;
                    showSkills = vis.skills ?? true;
                    showProjects = vis.projects ?? true;
                    showGithub = vis.github ?? true;
                    showContact = vis.contact ?? true;
                }
            }

            await sql`
        INSERT INTO site_config (
          nav_cta_label, seo_title, seo_description,
          show_resume_button, show_about, show_experience,
          show_education, show_skills, show_projects,
          show_github, show_contact
        ) VALUES (
          ${navCta}, ${sTitle}, ${sDesc},
          ${showResume}, ${showAbout}, ${showExperience},
          ${showEducation}, ${showSkills}, ${showProjects},
          ${showGithub}, ${showContact}
        );
      `;
            console.log("  ✅ Initialized site_config with merged settings & profile data");
        }

        // Now clean up profile old config fields
        await sql`ALTER TABLE profile DROP COLUMN IF EXISTS nav_cta_label;`;
        await sql`ALTER TABLE profile DROP COLUMN IF EXISTS site_title;`;
        await sql`ALTER TABLE profile DROP COLUMN IF EXISTS site_description;`;
        await sql`DROP TABLE IF EXISTS site_settings;`;
        console.log("  ✅ Cleaned up old site_settings and profile config fields");
    } catch (err) {
        console.warn("  ⚠️ site_config migration warning:", err);
    }

    // ── 3. HERO & HERO_ROLES TABLE ──
    console.log("📦 Migrating hero and hero_roles tables...");
    try {
        if (await columnExists("hero", "badge")) {
            await sql`ALTER TABLE hero RENAME COLUMN badge TO experience_badge;`;
            console.log("  ✅ Renamed hero.badge -> experience_badge");
        }
        if (await columnExists("hero", "primary_cta_href")) {
            await sql`ALTER TABLE hero RENAME COLUMN primary_cta_href TO primary_cta_url;`;
            console.log("  ✅ Renamed hero.primary_cta_href -> primary_cta_url");
        }
        if (await columnExists("hero", "secondary_cta_href")) {
            await sql`ALTER TABLE hero RENAME COLUMN secondary_cta_href TO secondary_cta_url;`;
            console.log("  ✅ Renamed hero.secondary_cta_href -> secondary_cta_url");
        }

        await sql`
      CREATE TABLE IF NOT EXISTS hero_roles (
        id SERIAL PRIMARY KEY,
        role VARCHAR(100) NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
    `;

        if (await columnExists("hero", "typewriter_words")) {
            const heroRows = await sql`SELECT typewriter_words FROM hero LIMIT 1;`;
            const words = (heroRows[0]?.typewriter_words as string[]) || [];
            const existingRoles = await sql`SELECT id FROM hero_roles LIMIT 1;`;
            if (existingRoles.length === 0 && words.length > 0) {
                for (let i = 0; i < words.length; i++) {
                    await sql`INSERT INTO hero_roles (role, sort_order) VALUES (${words[i]}, ${i});`;
                }
                console.log(`  ✅ Migrated ${words.length} typewriter roles into hero_roles table`);
            }
            await sql`ALTER TABLE hero DROP COLUMN IF EXISTS typewriter_words;`;
            console.log("  ✅ Dropped hero.typewriter_words JSON column");
        }
    } catch (err) {
        console.warn("  ⚠️ Hero migration warning:", err);
    }

    // ── 4. ABOUT TABLE ──
    console.log("📦 Migrating about table...");
    try {
        await sql`ALTER TABLE about DROP COLUMN IF EXISTS heading_name;`;
        if (await columnExists("about", "body")) {
            await sql`ALTER TABLE about RENAME COLUMN body TO content;`;
            console.log("  ✅ Renamed about.body -> content");
        }
        if (await columnExists("about", "body_extra")) {
            await sql`ALTER TABLE about RENAME COLUMN body_extra TO content_secondary;`;
            console.log("  ✅ Renamed about.body_extra -> content_secondary");
        }
        if (await columnExists("about", "image_url")) {
            await sql`ALTER TABLE about RENAME COLUMN image_url TO photo_url;`;
            console.log("  ✅ Renamed about.image_url -> photo_url");
        }
    } catch (err) {
        console.warn("  ⚠️ About migration warning:", err);
    }

    // ── 5. CONTACT TABLE ──
    console.log("📦 Migrating contact table...");
    try {
        if ((await tableExists("contact_settings")) && !(await tableExists("contact"))) {
            await sql`ALTER TABLE contact_settings RENAME TO contact;`;
            console.log("  ✅ Renamed contact_settings table -> contact");
        }

        if (await tableExists("contact")) {
            if (await columnExists("contact", "headline")) {
                await sql`ALTER TABLE contact RENAME COLUMN headline TO eyebrow;`;
                console.log("  ✅ Renamed contact.headline -> eyebrow");
            }
            if (await columnExists("contact", "subtext")) {
                await sql`ALTER TABLE contact RENAME COLUMN subtext TO description;`;
                console.log("  ✅ Renamed contact.subtext -> description");
            }
        }
    } catch (err) {
        console.warn("  ⚠️ Contact migration warning:", err);
    }

    // ── 6. SOCIAL_LINKS TABLE ──
    console.log("📦 Migrating social_links table...");
    try {
        if (await columnExists("social_links", "href")) {
            await sql`ALTER TABLE social_links RENAME COLUMN href TO url;`;
            console.log("  ✅ Renamed social_links.href -> url");
        }
    } catch (err) {
        console.warn("  ⚠️ Social links migration warning:", err);
    }

    // ── 7. PROJECTS TABLE ──
    console.log("📦 Migrating projects table...");
    try {
        if (await columnExists("projects", "number")) {
            await sql`ALTER TABLE projects RENAME COLUMN number TO display_number;`;
            console.log("  ✅ Renamed projects.number -> display_number");
        }
        if (await columnExists("projects", "link")) {
            await sql`ALTER TABLE projects RENAME COLUMN link TO live_url;`;
            console.log("  ✅ Renamed projects.link -> live_url");
        }
        if (await columnExists("projects", "github")) {
            await sql`ALTER TABLE projects RENAME COLUMN github TO github_url;`;
            console.log("  ✅ Renamed projects.github -> github_url");
        }
        if (await columnExists("projects", "image")) {
            await sql`ALTER TABLE projects RENAME COLUMN image TO image_url;`;
            console.log("  ✅ Renamed projects.image -> image_url");
        }
        if (await columnExists("projects", "hidden")) {
            await sql`ALTER TABLE projects RENAME COLUMN hidden TO is_hidden;`;
            console.log("  ✅ Renamed projects.hidden -> is_hidden");
        }
    } catch (err) {
        console.warn("  ⚠️ Projects migration warning:", err);
    }

    // ── 8. EXPERIENCE & EXPERIENCE_LINKS TABLE ──
    console.log("📦 Migrating experience and experience_links tables...");
    try {
        if (await columnExists("experience", "subtitle")) {
            await sql`ALTER TABLE experience RENAME COLUMN subtitle TO organization;`;
            console.log("  ✅ Renamed experience.subtitle -> organization");
        }
        if (await columnExists("experience", "hidden")) {
            await sql`ALTER TABLE experience RENAME COLUMN hidden TO is_hidden;`;
            console.log("  ✅ Renamed experience.hidden -> is_hidden");
        }

        await sql`
      CREATE TABLE IF NOT EXISTS experience_links (
        id SERIAL PRIMARY KEY,
        experience_id INTEGER NOT NULL REFERENCES experience(id) ON DELETE CASCADE,
        label VARCHAR(120) NOT NULL,
        url TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
    `;

        if (await columnExists("experience", "links")) {
            const expRows = await sql`SELECT id, links FROM experience;`;
            for (const row of expRows) {
                const links = (row.links as { label: string; href?: string; url?: string }[]) || [];
                for (let i = 0; i < links.length; i++) {
                    const l = links[i];
                    const urlVal = l.url || l.href || "";
                    if (l.label && urlVal) {
                        await sql`
              INSERT INTO experience_links (experience_id, label, url, sort_order)
              VALUES (${row.id}, ${l.label}, ${urlVal}, ${i});
            `;
                    }
                }
            }
            await sql`ALTER TABLE experience DROP COLUMN IF EXISTS links;`;
            console.log("  ✅ Migrated experience links JSON -> experience_links child table");
        }

        await sql`ALTER TABLE experience DROP COLUMN IF EXISTS bullets;`;
        console.log("  ✅ Dropped legacy bullets column from experience");
    } catch (err) {
        console.warn("  ⚠️ Experience migration warning:", err);
    }

    // ── 9. EDUCATION TABLE ──
    console.log("📦 Migrating education table...");
    try {
        if (await columnExists("education", "subtitle")) {
            await sql`ALTER TABLE education RENAME COLUMN subtitle TO institution;`;
            console.log("  ✅ Renamed education.subtitle -> institution");
        }
        if (await columnExists("education", "hidden")) {
            await sql`ALTER TABLE education RENAME COLUMN hidden TO is_hidden;`;
            console.log("  ✅ Renamed education.hidden -> is_hidden");
        }
        await sql`ALTER TABLE education DROP COLUMN IF EXISTS bullets;`;
        console.log("  ✅ Dropped legacy bullets column from education");
    } catch (err) {
        console.warn("  ⚠️ Education migration warning:", err);
    }

    console.log("🎉 Database schema migration V2 completed successfully!");
}

runMigration().catch((err) => {
    console.error("❌ Migration failed:", err);
    process.exit(1);
});
