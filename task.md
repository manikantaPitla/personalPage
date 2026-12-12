# Project Task & Architecture Specification

> **Workspace**: `portfolio-mani` (`manikantapitla.in`)  
> **Status**: Production CMS Integration Active (Next.js 16 App Router + Neon PostgreSQL + Drizzle ORM)  
> **Last Updated**: November 2026

---

## 1. Core Engineering Instructions & Principles

1. **Strict Zero-Fallback Rule**:
    - Never import or use fallback mock objects (`PORTFOLIO_DATA`, static placeholders) across public and CMS components.
    - All portfolio content is queried directly from Neon PostgreSQL using Drizzle ORM or received via strictly typed props.
    - Missing database records must throw clear initialization errors during server fetch—never mask database disconnects with hardcoded fallback data.
2. **Error Fallback Boundaries**:
    - Error fallbacks are strictly permitted **only** at API response boundaries (e.g., `{ error: "Invalid credentials" }` or `{ error: "Server error" }`).
    - UI components must never silently substitute fake mock data on error.
3. **Destructuring & Strict TypeScript Typing**:
    - All component props, action payloads, and service inputs must be explicitly typed using interfaces in `src/types/portfolio.ts`.
    - Prefer clean destructuring syntax (`const { name, role, hero, about, ... } = data;`).
    - Zero `any` types across the codebase.
4. **Code Splitting & Reusability**:
    - Maintain co-located client forms for dashboard pages (`ProfileClient.tsx`, `ProjectsClient.tsx`, `ExperienceClient.tsx`, etc.) to keep parent pages pure Server Components.
    - Keep reusable UI components modular (`ToggleSwitch`, `FormField`, `CMSCard`, `CMSHeader`, `DashboardCard`, `ImageUpload`).
5. **Database-Driven Toggles**:
    - All toggle controls (`showResumeButton`, section visibility, project/experience/education `isHidden` flags) must directly reflect database state and update Neon PostgreSQL via Server Actions.
    - Every mutation must immediately trigger Next.js cache purging via `revalidateTag("portfolio", "default")`.
6. **Optimized Zero-Waterfall Architecture**:
    - Batch database queries with `Promise.all` in `src/lib/portfolio.ts` across all 14 tables to guarantee $O(1)$ database network round-trip time (zero query waterfalls).
    - All database writes use parameterized Drizzle SQL transactions to eliminate SQL injection risks.
7. **Clean Normalized Schema Design**:
    - Zero JSONB for relational or boolean flags: explicit boolean columns on `site_config`, normalized child tables for `hero_roles`, `experience_links`, `skills`.
    - Consistent naming conventions: all URLs named `url`, all images named `*Url`, all flags named `is*` or `show*`.

---

## 2. Unit & Integration Testing Specification (Final Implementation Phase)

> [!NOTE]
> This comprehensive test suite is scheduled for the final implementation phase after rich media setup. Each task below must be implemented with Jest / Vitest / React Testing Library.

### A. Database Layer (`src/db`)

- [ ] **DB Connection Test**: Verify `src/db/index.ts` connects over HTTPS via `@neondatabase/serverless` with valid credentials and handles dummy connection string gracefully at static build time.
- [ ] **Schema Constraint Tests**:
    - `admin_users`: Verify email uniqueness, non-null password hash, and default timestamp.
    - `profile`: Verify single-row structure and length limits on name/email/githubUsername.
    - `projects`: Verify `sort_order` ordering and default `is_hidden: false`.
    - `experience` & `education`: Verify `organization` and `institution` columns and `is_hidden` defaults.
    - `experience_links`: Verify foreign key cascade delete to `experience.id`.
    - `site_config`: Verify explicit boolean section visibility columns (`show_about`, `show_experience`, etc.).

### B. Authentication & Edge Security (`src/lib/auth.ts`, `src/middleware.ts`)

- [ ] **JWT Signing (`signJWT`)**:
    - Generates valid HS256 JWT containing `{ email, role }` with 24-hour expiration (`exp` header).
- [ ] **JWT Verification (`verifyJWT`)**:
    - Returns decoded payload when passed a valid token.
    - Returns `null` when passed an expired token.
    - Returns `null` when passed a tampered or malformed signature.
- [ ] **Password Hashing (`hashPassword` & `comparePassword`)**:
    - `hashPassword` produces a valid bcrypt hash with cost factor 12.
    - `comparePassword` returns `true` for matching plain-text password.
    - `comparePassword` returns `false` for incorrect password.
- [ ] **Session Extraction (`getSession`)**:
    - Reads `session_token` cookie and verifies payload via `verifyJWT`.
    - Returns `null` if cookie is absent.
- [ ] **Edge Proxy Middleware (`src/middleware.ts`)**:
    - Unauthenticated GET requests to `/cms` or `/cms/*` redirect with 307/302 to `/cms/login`.
    - Unauthenticated requests to `/cms/login` are allowed through (no redirect loop).
    - Requests to `/cms/*` with valid `session_token` cookie proceed with `NextResponse.next()`.
    - Public routes (`/`, `/api/auth/login`, static assets) bypass middleware inspection.

### C. Authentication API Routes (`src/app/api/auth`)

- [ ] **`POST /api/auth/login`**:
    - Returns 200 and sets `Set-Cookie: session_token=...; HttpOnly; Secure; SameSite=Lax` on valid email & password.
    - Returns 401 `{ error: "Invalid email or password." }` on invalid credentials.
    - Returns 400 `{ error: "Email and password are required." }` on empty payload.
- [ ] **`POST /api/auth/logout`**:
    - Returns 200 and sets cookie `session_token` with `Max-Age=0` to expire session.
- [ ] **`GET /api/auth/me`**:
    - Returns `{ authenticated: true, user: { email, role } }` when session cookie is valid.
    - Returns 401 `{ authenticated: false, error: "Unauthenticated" }` when cookie is missing or invalid.

### D. Server Actions & Mutations (`src/app/cms/(dashboard)/actions.ts`)

- [ ] **Authorization Guard (`requireAuth`)**:
    - Every action throws `"Unauthorized: Active admin session required."` if called without session.
- [ ] **`saveProfile`**:
    - Upserts `profile`, `hero`, `about`, replaces `hero_roles`, and replaces `hero_stats`.
    - Calls `revalidateTag("portfolio", "default")` and `revalidatePath("/cms/profile")`.
- [ ] **`saveSettings`**:
    - Updates profile metadata, contact copy, replaces `social_links`, and upserts `site_config`.
    - Successfully updates `showResumeButton` and explicit section boolean columns.
    - Calls `revalidateTag("portfolio", "default")`.
- [ ] **`saveProjectsList`**:
    - Atomically replaces `projects` table preserving order index and `is_hidden` boolean flags.
    - Calls `revalidateTag("portfolio", "default")`.
- [ ] **`saveExperienceList`**:
    - Replaces `experience` table preserving order, attached links in `experience_links`, and `is_hidden` flag.
    - Calls `revalidateTag("portfolio", "default")`.
- [ ] **`saveEducationList`**:
    - Replaces `education` table preserving order and `is_hidden` flag.
    - Calls `revalidateTag("portfolio", "default")`.
- [ ] **`saveSkillsList`**:
    - Replaces `skill_groups` and child `skills` rows preserving hierarchy and ordering.
    - Calls `revalidateTag("portfolio", "default")`.

### E. Data Fetching & Caching (`src/lib/portfolio.ts`)

- [ ] **Zero-Waterfall Batch Query**:
    - Executes a single `Promise.all` across all 14 tables.
- [ ] **Zero-Fallback Enforcement**:
    - Throws an Error if no profile record exists in the database.
    - Constructs `UnifiedPortfolioData` entirely from database records without any fallback object imports.
- [ ] **Cache Revalidation**:
    - Returns cached data on subsequent calls with cache tag `portfolio`.

### F. Toggle Switch & Visibility State Integration

- [ ] **`ToggleSwitch` Component**:
    - Renders accessible `role="switch"` and `aria-checked`.
    - Triggers `onChange(!checked)` on click.
    - Disables pointer events and click handlers when `disabled=true`.
    - Toggles smoothly between visual checked (`bg-accent`) and unchecked states.
- [ ] **`showResumeButton` Toggle**:
    - Settings page toggle updates `site_config.show_resume_button` in DB.
    - When `true`, Hero section renders resume CTA button.
    - When `false`, Hero section omits resume CTA button.
- [ ] **Section Visibility Toggles**:
    - Setting a section (e.g. `education: false`) in Settings hides the section from `HomePage` rendering.
    - Navbar filters out hidden section links from desktop and mobile navigation.
- [ ] **Per-Item Hide/Show Toggles**:
    - Setting a project `is_hidden: true` excludes it from `Projects` component rendering.
    - Setting an experience item `is_hidden: true` excludes it from `Experience` timeline.
    - Setting an education item `is_hidden: true` excludes it from `Education` timeline.

### G. Public Section Components (Props & Rendering)

- [ ] **`Hero`**: Destructures and renders `name`, `eyebrow`, `experienceBadge`, `roles`, `intro`, `stats`, and `socials` from database props.
- [ ] **`About`**: Renders `lead`, `content`, `contentSecondary`, and illustration image.
- [ ] **`Projects`**: Renders project cards with title, year, links, and filters hidden items.
- [ ] **`Experience`**: Renders timeline positions, organization, and attached URLs.
- [ ] **`Education`**: Renders academic degrees, institution, and highlights.
- [ ] **`Skills`**: Renders grouped categories and chips.
- [ ] **`Contact`**: Submits form data via Web3Forms, validates inputs, and renders animated modal.
- [ ] **`Navbar` & `Footer`**: Display dynamic site name, copyright year, and custom footer note.

### H. Cloudinary Signed Uploads & Media (Phase 4A)

- [ ] **`POST /api/upload/sign`**:
    - Rejects unauthenticated requests with 401 Unauthorized.
    - Strictly enforces root folder `portfolio-page` (e.g. `portfolio-page/avatar`, `portfolio-page/projects`).
    - Returns valid SHA-1 signature, timestamp, apiKey, and cloudName for authenticated admin session.
- [ ] **`POST /api/upload`**:
    - Rejects unauthenticated requests with 401.
    - Rejects missing or non-image file uploads with 400.
    - Rejects files exceeding 10MB limit with 400.
    - Uploads directly to Cloudinary under `portfolio-page/${subfolder}` using secure server signature.
    - Returns `{ url, publicId, width, height }`.
- [ ] **`ImageUpload` Component**:
    - Drag & drop and file input upload with progress loader.
    - Shows current image preview with remove/replace capability.
    - Allows manual URL editing as fallback.
    - Calls `onChange(url)` with secure Cloudinary URL.

### I. Tiptap Rich Text Editor & Rendering (Phase 4B)

- [ ] **`TiptapEditor` Component**:
    - Renders formatting toolbar (Bold, Italic, BulletList, OrderedList, Blockquote, InlineCode, Link, Undo/Redo).
    - Emits clean HTML string to `onChange`.
    - Gracefully converts `<p></p>` to empty string.
    - Handles external value changes without infinite re-render loops.
    - Configures `immediatelyRender: false` for SSR hydration safety.
- [ ] **`RichText` Component**:
    - Safely renders HTML markup (paragraphs, bold, links, lists) with unified site styling.
    - Renders plain text directly if no HTML tags are present.
    - Supports custom container element (`as?: ElementType`).
- [ ] **Public Site Integration**:
    - `Hero` intro pitch renders rich text formatting.
    - `About` lead, content, and contentSecondary render rich text paragraphs and links.
    - `ProjectCard` renders project description with rich text support.
    - `Timeline` (Experience & Education) renders rich text descriptions.

### J. Unified Layouts & Code Formatting

- [ ] **`CMSPageLayout` Component**:
    - Unifies page container width, eyebrow accent tag, title, description, and save button with stateful feedback.
    - Supports custom actions node (`actions?: ReactNode`) for section-specific buttons ("Add Project", "Add Position", etc.).
- [ ] **Prettier Code Styling**:
    - Configured via `.prettierrc` and `.prettierignore`.
    - Scripts `npm run format` and `npm run format:check` verify 100% adherence.

---

## 3. Implementation Status Summary

| Phase        | Description                                                                         | Status                   |
| ------------ | ----------------------------------------------------------------------------------- | ------------------------ |
| **Phase 1**  | Foundation: Neon PostgreSQL, Drizzle ORM, Edge JWT Auth, Middleware                 | ✅ 100% Complete         |
| **Phase 2**  | CMS CRUD: Server Actions, Server Component Loaders, Live Counters                   | ✅ 100% Complete         |
| **Phase 3**  | Public Site: Direct Database Integration, Zero Fallbacks, Visibility Toggles        | ✅ 100% Complete         |
| **Phase 4A** | Cloudinary Signed Uploads: Root folder `portfolio-page`, ImageUpload component      | ✅ 100% Complete         |
| **Phase 4B** | Tiptap Rich Text Editor: Multi-field integration & public RichText rendering        | ✅ 100% Complete         |
| **Phase 4C** | Clean DB Architecture V2: 14 Normalized Tables, Zero JSONB, Migration & Full Wireup | ✅ 100% Complete         |
| **Phase 5**  | Quality Assurance: Comprehensive Unit & Integration Test Suite (as specified above) | 📋 Ready for Final Phase |
