import { pgTable, serial, varchar, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ── Admin Users ──
export const adminUsers = pgTable("admin_users", {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    mfaEnabled: boolean("mfa_enabled").default(false).notNull(),
    mfaSecretEncrypted: text("mfa_secret_encrypted"),
    mfaEnabledAt: timestamp("mfa_enabled_at"),
    mfaLastUsedStep: integer("mfa_last_used_step"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    lastLoginAt: timestamp("last_login_at"),
});

export const adminRecoveryCodes = pgTable("admin_recovery_codes", {
    id: serial("id").primaryKey(),
    adminUserId: integer("admin_user_id")
        .references(() => adminUsers.id, { onDelete: "cascade" })
        .notNull(),
    codeHash: varchar("code_hash", { length: 255 }).notNull(),
    usedAt: timestamp("used_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const authRateLimits = pgTable("auth_rate_limits", {
    key: varchar("key", { length: 191 }).primaryKey(),
    attempts: integer("attempts").default(0).notNull(),
    resetAt: timestamp("reset_at").notNull(),
    alertSent: boolean("alert_sent").default(false).notNull(),
    lastAttemptedEmail: varchar("last_attempted_email", { length: 255 }).default("").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Profile (Single Row Identity) ──
export const profile = pgTable("profile", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    preferredName: varchar("preferred_name", { length: 60 }).notNull(),
    role: varchar("role", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    location: varchar("location", { length: 120 }).notNull(),
    workStatus: varchar("work_status", { length: 120 }).notNull(),
    avatarUrl: text("avatar_url").default("").notNull(),
    resumeUrl: text("resume_url").default("").notNull(),
    githubUsername: varchar("github_username", { length: 120 }).notNull(),
    logoText: varchar("logo_text", { length: 20 }).default("").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Hero Section ──
export const hero = pgTable("hero", {
    id: serial("id").primaryKey(),
    eyebrow: varchar("eyebrow", { length: 120 }).default("Hello, I'm").notNull(),
    experienceBadge: varchar("experience_badge", { length: 120 }).default("1+ Years Experience").notNull(),
    intro: text("intro").notNull(),
    primaryCtaLabel: varchar("primary_cta_label", { length: 80 }).default("View Projects").notNull(),
    primaryCtaUrl: varchar("primary_cta_url", { length: 255 }).default("#projects").notNull(),
    secondaryCtaLabel: varchar("secondary_cta_label", { length: 80 }).default("Resume").notNull(),
    secondaryCtaUrl: varchar("secondary_cta_url", { length: 255 }).default("").notNull(),
});

// ── Hero Cycling Roles ──
export const heroRoles = pgTable("hero_roles", {
    id: serial("id").primaryKey(),
    role: varchar("role", { length: 100 }).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
});

// ── Hero Metric Stats ──
export const heroStats = pgTable("hero_stats", {
    id: serial("id").primaryKey(),
    value: varchar("value", { length: 40 }).notNull(),
    label: varchar("label", { length: 80 }).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
});

// ── About Section ──
export const about = pgTable("about", {
    id: serial("id").primaryKey(),
    lead: text("lead").notNull(),
    content: text("content").notNull(),
    contentSecondary: text("content_secondary").default("").notNull(),
    photoUrl: text("photo_url").default("/mani-dev.png").notNull(),
});

// ── Contact Section ──
export const contact = pgTable("contact", {
    id: serial("id").primaryKey(),
    eyebrow: varchar("eyebrow", { length: 160 }).default("Let's work together.").notNull(),
    heading: text("heading").default("Have a good\nidea?").notNull(),
    description: text("description").default("Tell me a little about what you're building. I'll get back to you within 24 hours.").notNull(),
    ctaLabel: varchar("cta_label", { length: 80 }).default("Send a message").notNull(),
    footerNote: text("footer_note").default("").notNull(),
});

// ── Social Channels ──
export const socialLinks = pgTable("social_links", {
    id: serial("id").primaryKey(),
    label: varchar("label", { length: 80 }).notNull(),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
});

// ── Projects ──
export const projects = pgTable("projects", {
    id: serial("id").primaryKey(),
    displayNumber: varchar("display_number", { length: 10 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    category: varchar("category", { length: 160 }).notNull(),
    year: varchar("year", { length: 20 }).notNull(),
    description: text("description").default("").notNull(),
    liveUrl: text("live_url").default("").notNull(),
    githubUrl: text("github_url").default("").notNull(),
    imageUrl: text("image_url").default("").notNull(),
    isHidden: boolean("is_hidden").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Work Experience ──
export const experience = pgTable("experience", {
    id: serial("id").primaryKey(),
    year: varchar("year", { length: 80 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    organization: varchar("organization", { length: 160 }).notNull(),
    description: text("description").default("").notNull(),
    isHidden: boolean("is_hidden").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Work Experience Attached Links ──
export const experienceLinks = pgTable("experience_links", {
    id: serial("id").primaryKey(),
    experienceId: integer("experience_id")
        .references(() => experience.id, { onDelete: "cascade" })
        .notNull(),
    label: varchar("label", { length: 120 }).notNull(),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
});

// ── Education ──
export const education = pgTable("education", {
    id: serial("id").primaryKey(),
    year: varchar("year", { length: 80 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    institution: varchar("institution", { length: 160 }).notNull(),
    description: text("description").default("").notNull(),
    isHidden: boolean("is_hidden").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Skill Groups ──
export const skillGroups = pgTable("skill_groups", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 120 }).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
});

// ── Individual Skills ──
export const skills = pgTable("skills", {
    id: serial("id").primaryKey(),
    skillGroupId: integer("skill_group_id")
        .references(() => skillGroups.id, { onDelete: "cascade" })
        .notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
});

// ── Site Configuration (Behavior, SEO, Appearance & Analytics) ──
export const siteConfig = pgTable("site_config", {
    id: serial("id").primaryKey(),
    // ── Navigation
    navCtaLabel: varchar("nav_cta_label", { length: 60 }).default("Let's Talk").notNull(),
    // ── SEO
    seoTitle: varchar("seo_title", { length: 255 }).default("Manikanta Pitla — Software Engineer").notNull(),
    seoDescription: text("seo_description")
        .default(
            "Manikanta Pitla is a Software Engineer based in Hyderabad, specializing in building production web and mobile apps using React, React Native, Next.js, and TypeScript."
        )
        .notNull(),
    // ── Section Visibility
    showResumeButton: boolean("show_resume_button").default(true).notNull(),
    showAbout: boolean("show_about").default(true).notNull(),
    showExperience: boolean("show_experience").default(true).notNull(),
    showEducation: boolean("show_education").default(true).notNull(),
    showSkills: boolean("show_skills").default(true).notNull(),
    showProjects: boolean("show_projects").default(true).notNull(),
    showGithub: boolean("show_github").default(true).notNull(),
    showContact: boolean("show_contact").default(true).notNull(),
    // ── Appearance (Theme)
    accentColor: varchar("accent_color", { length: 20 }).default("#f97316").notNull(),
    accentColorLight: varchar("accent_color_light", { length: 20 }).default("#ea580c").notNull(),
    fontBody: varchar("font_body", { length: 60 }).default("Space Grotesk").notNull(),
    fontMono: varchar("font_mono", { length: 60 }).default("DM Mono").notNull(),
    defaultTheme: varchar("default_theme", { length: 10 }).default("dark").notNull(),
    appearanceVersion: varchar("appearance_version", { length: 36 }).default("").notNull(),
    // ── Analytics
    ga4MeasurementId: varchar("ga4_measurement_id", { length: 30 }).default("").notNull(),
    analyticsEnabled: boolean("analytics_enabled").default(true).notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Resume Templates ──
export const resumeTemplates = pgTable("resume_templates", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    description: text("description").default("").notNull(),
    layout: varchar("layout", { length: 20 }).default("single-column").notNull(), // "single-column" | "two-column"
    fontHeading: varchar("font_heading", { length: 60 }).default("Inter").notNull(),
    fontBody: varchar("font_body", { length: 60 }).default("Inter").notNull(),
    primaryColor: varchar("primary_color", { length: 20 }).default("#111827").notNull(),
    accentColor: varchar("accent_color", { length: 20 }).default("#2563eb").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
    isPublished: boolean("is_published").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Relations ──
export const experienceRelations = relations(experience, ({ many }) => ({
    links: many(experienceLinks),
}));

export const experienceLinksRelations = relations(experienceLinks, ({ one }) => ({
    experience: one(experience, {
        fields: [experienceLinks.experienceId],
        references: [experience.id],
    }),
}));

export const skillGroupsRelations = relations(skillGroups, ({ many }) => ({
    skills: many(skills),
}));

export const adminUsersRelations = relations(adminUsers, ({ many }) => ({
    recoveryCodes: many(adminRecoveryCodes),
}));

export const adminRecoveryCodesRelations = relations(adminRecoveryCodes, ({ one }) => ({
    user: one(adminUsers, {
        fields: [adminRecoveryCodes.adminUserId],
        references: [adminUsers.id],
    }),
}));

export const skillsRelations = relations(skills, ({ one }) => ({
    group: one(skillGroups, {
        fields: [skills.skillGroupId],
        references: [skillGroups.id],
    }),
}));
