# Architecture Guide

This project follows a **feature-modular Next.js App Router architecture**: domain logic, UI views, hooks, Zod schemas, Server Actions, and types live inside self-contained feature modules under `src/features/`, while `src/app/` contains thin route shells, layouts, and HTTP route boundaries.

---

## 1. Directory Structure

```text
src/
├── app/                         # Next.js App Router: thin pages, layouts, and API route handlers
│   ├── api/
│   │   ├── auth/                # Login, logout, session check, and MFA endpoints
│   │   ├── contact/             # Public contact form handler
│   │   ├── media/               # Cloudinary inventory, folders, and asset deletion
│   │   ├── resume-templates/    # Published resume template read endpoint
│   │   └── upload/              # Server upload & SHA-1 upload signature endpoints
│   ├── cms/
│   │   ├── login/               # CMS login route
│   │   └── (dashboard)/         # Authenticated CMS studio pages
│   ├── resume-builder/          # Public Resume Studio route
│   ├── globals.css              # Design tokens, dark/light themes, shared utility surfaces
│   ├── layout.tsx               # Root layout, fonts, theme bootstrap, analytics
│   ├── not-found.tsx            # Dynamic 404 page
│   ├── page.tsx                 # Public portfolio home page (SSR)
│   ├── robots.ts
│   └── sitemap.ts
│
├── features/                    # Domain feature modules
│   ├── auth/                    # Authentication, JWT sessions, TOTP MFA, rate-limiting, telemetry
│   ├── media/                   # Cloudinary SDK service, Media Library UI, upload hooks & dialogs
│   ├── portfolio/               # Portfolio queries, CMS editors, dashboard widgets, public sections
│   ├── resume-builder/          # Resume Studio editor, A4 templates, template manager, session hook
│   └── settings/                # Appearance, live theme preview, visibility, SEO & GA4 settings
│
├── components/                  # Cross-feature UI primitives and CMS chrome
│   ├── cms/                     # AuthProvider, CMSHeader, CMSPageLayout, CMSCard, Sidebar, Topbar, TiptapEditor
│   ├── layout/                  # Public Navbar, Footer, SmoothScroll, SplashWrapper
│   └── ui/                      # Button, ConfirmDialog, Dialog, DropdownMenu, SegmentedTabs, OtpCodeInput, etc.
│
├── hooks/                       # Shared React hooks across features
│   ├── useCopyToClipboard.ts    # Clipboard copy with timed indicator reset
│   ├── useDirtyState.ts         # Canonical snapshot diffing for Save button gating
│   └── useEditableList.ts       # Ordered collection editing (add/remove/duplicate/reorder + dirty state)
│
├── db/                          # Drizzle ORM client, PostgreSQL schema, seed & reset scripts
├── data/                        # Seed datasets, navigation items, sample resume builder preset
├── lib/                         # Cross-cutting infrastructure (envConfig, validation, analytics, utils)
├── services/                    # Shared Web3Forms email & login security alert service
└── proxy.ts                     # Next.js 16 request proxy (CMS auth guard + resume-builder subdomain rewrite)
```

---

## 2. Feature Modules (`src/features/`)

Each feature owns its domain boundary and exposes UI components, hooks, actions, schemas, and types cleanly:

| Feature              | Responsibilities                                                                                                                                                                                       | Key Entry Points                                                                                                                                                           |
| :------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`auth`**           | Session JWTs (`jose`), `bcryptjs` password verification, TOTP MFA (`otpauth` + `qrcode`), AES-256-GCM secret encryption, DB-backed rate limits, device telemetry, login UI & MFA dialogs               | `lib/jwt.ts`, `lib/totp.ts`, `lib/rate-limit.ts`, `services/auth-mfa.service.ts`, `components/CmsLoginView.tsx`, `components/MfaSettingsCard.tsx`                          |
| **`media`**          | Cloudinary API listing, folder creation/deletion, buffer upload, SHA-1 direct-upload signing, format helpers, Media Library view & picker modal                                                        | `services/cloudinary.service.ts`, `hooks/useMediaAssets.ts`, `hooks/useCloudinaryUpload.ts`, `components/MediaLibraryView.tsx`, `components/ImageUploadField.tsx`          |
| **`portfolio`**      | Batched 14-table PostgreSQL read (`getPortfolioData`), Zod validation & Server Actions, path revalidation, Content Health scorer, GitHub REST integration, all CMS editors & public portfolio sections | `queries/portfolio.queries.ts`, `actions/portfolio.actions.ts`, `services/github-activity.service.ts`, `services/content-health.ts`, `components/{cms,dashboard,public}/*` |
| **`resume-builder`** | Template CRUD Server Actions, session-only browser storage (`sessionStorage`), split form/A4 canvas UI, `Modern` / `Classic` / `Minimal` printable templates, CMS Template Manager                     | `actions/template.actions.ts`, `hooks/useResumeSession.ts`, `components/ResumeBuilderView.tsx`, `components/TemplateManagerView.tsx`                                       |
| **`settings`**       | Tabbed CMS Settings UI (`Appearance`, `SiteVisibility`, `SeoAnalytics`, embedded `MfaSettingsCard`), live Theme Component Preview dialog, `saveSettings` Server Action                                 | `actions/settings.actions.ts`, `schemas.ts`, `components/SettingsView.tsx`, `components/ThemePreviewDialog.tsx`                                                            |

---

## 3. Request Routing & Auth Flow

1. **Request Proxy ([`src/proxy.ts`](../src/proxy.ts))**:
    - Rewrites `resume-builder.*` subdomain requests to `/resume-builder`.
    - Protects `/cms/*` routes (excluding `/cms/login`) by verifying the `session_token` cookie (`purpose === "cms_session"`) via `jose`.
2. **Two-Step Authentication**:
    - `POST /api/auth/login` verifies password against `admin_users` with IP-scoped sliding-window rate limiting (`auth_rate_limits`).
    - If `mfaEnabled` is false: issues `session_token` cookie (24h).
    - If `mfaEnabled` is true: issues short-lived `mfa_challenge_token` cookie (5m); `POST /api/auth/mfa/verify` accepts either a 6-digit TOTP code (with replay protection via `mfaLastUsedStep`) or a single-use recovery code (`admin_recovery_codes`) before issuing `session_token`.
3. **Server Actions & API Authorization**:
    - Every CMS Server Action (`saveProfile`, `saveSettings`, template mutations, etc.) calls `getSession()` on the server before mutating PostgreSQL.
    - All media & auth management endpoints enforce `getSession()` / `getAuthenticatedAdmin()` before calling service functions.

---

## 4. Database Schema (`src/db/schema.ts`)

PostgreSQL via `@neondatabase/serverless` + Drizzle ORM (`18` tables):

- **Auth & Security**: `admin_users`, `admin_recovery_codes`, `auth_rate_limits`
- **Core Identity & Copy**: `profile`, `hero`, `hero_roles`, `hero_stats`, `about`, `contact`, `social_links`
- **Portfolio Collections**: `projects`, `experience`, `experience_links`, `education`, `skill_groups`, `skills`
- **Site Configuration & Resume Studio**: `site_config`, `resume_templates`

Schema design decisions:

- Boolean toggles and theme settings are stored as explicit columns on `site_config` (with `appearanceVersion` cache busting on save).
- Normalized child tables (`hero_roles`, `hero_stats`, `experience_links`, `skills`) cascade cleanly on parent delete.

---

## 5. Data Flow, Caching & Dirty-State Gating

- **Public Read Path**: [`getPortfolioData()`](../src/features/portfolio/queries/portfolio.queries.ts) wraps a batched `Promise.all` query across all portfolio tables in React `cache()` so `generateMetadata`, root layout, and `HomePage` share one database round-trip per request (`force-dynamic`). Throws immediately if the database is uninitialized rather than substituting mock fallbacks.
- **Write & Cache Invalidation Path**: All portfolio & settings mutations pass Zod validation (`src/lib/validation.ts` + feature `schemas.ts`), write atomically to PostgreSQL, and call `revalidatePortfolioSite(...)` to refresh `/`, the layout, and CMS routes.
- **CMS Save Gating**: Every editable CMS section tracks canonical serialized state through [`useDirtyState`](../src/hooks/useDirtyState.ts) (directly or via [`useEditableList`](../src/hooks/useEditableList.ts)). `CMSHeader` disables **Save Changes** until an actual change exists and resets the baseline via `markSaved()` upon successful save.

---

## 6. Styling & Design System

- **Tokens & Utility Surfaces ([`src/app/globals.css`](../src/app/globals.css))**:
    - `:root` and `.dark` define surface/text/accent tokens (`--background`, `--foreground`, `--surface`, `--border`, `--accent`, `--accent-hover`, `--accent-soft`, `--text-muted`, `--text-inverse`, `--accent-glow`, `--chart-1..7`).
    - Shared CSS utilities (`.bg-ambient-glow`, `.bg-accent-radial`, `.bg-dotted-canvas`, `.bg-grid-pattern`, `.theme-preview-dark`, `.theme-preview-light`) centralize gradients, canvas patterns, and preview theme variables outside component JSX.
    - Database-saved accent colors and fonts are injected dynamically into CSS custom properties at render time without overwriting the semantic theme structure.
- **Shared Motion & Tabs**: [`SegmentedTabs`](../src/components/ui/SegmentedTabs.tsx) and the CMS `Sidebar` use Framer Motion `layoutId` spring transitions; [`SettingsView`](../src/features/settings/components/SettingsView.tsx) unifies the section tabs and active panel inside one `CMSCard`.
