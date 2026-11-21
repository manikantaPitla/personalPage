# Portfolio CMS — Production Implementation Plan

> **Domain**: manikantapitla.in · **Stack**: Next.js 15 App Router + Neon + Drizzle + Cloudinary + Tiptap  
> Tick each box as work completes. Never start Phase N+1 without Phase N passing build + smoke test.

---

## Tech Stack

| Layer     | Current                    | Adding                         |
| --------- | -------------------------- | ------------------------------ |
| Framework | Next.js 15, React 19       | —                              |
| Styling   | Tailwind v4, Framer Motion | —                              |
| DB ORM    | —                          | Drizzle ORM + drizzle-kit      |
| Database  | —                          | Neon PostgreSQL (serverless)   |
| Auth      | Hardcoded bypass           | `jose` (JWT) + `bcryptjs`      |
| Images    | Static `/public`           | Cloudinary signed uploads      |
| Rich Text | `<textarea>`               | Tiptap (JSON → `generateHTML`) |
| Email     | Web3Forms                  | Web3Forms (unchanged)          |
| Hosting   | Vercel                     | Vercel (unchanged)             |

---

## Security Architecture

```
Browser                 Edge Middleware              App Server
  │                         │                           │
  │── POST /api/auth/login ─▶ (passes through)──────────▶
  │                         │                     bcrypt.compare(pw, hash)
  │◀─ Set-Cookie: session=<JWT> (HttpOnly, Secure, SameSite=Lax) ──
  │
  │── GET /cms/* ───────────▶ middleware.ts
  │                         │  jose.jwtVerify(token, JWT_SECRET)
  │                         │  → 401 → redirect /cms/login
  │                         │  → OK  → next()
  │◀─ 200 ─────────────────
```

**Rules:**

- JWT secret: `openssl rand -base64 32` → `JWT_SECRET` env var (never committed)
- Cookie flags: `HttpOnly; Secure; SameSite=Lax; Path=/cms; Max-Age=86400`
- Password stored as `bcrypt(password, 12)` in DB `admin_users` table
- All DB inputs go through Drizzle parameterized queries — zero raw SQL interpolation
- Cloudinary: server-side signed upload signatures only (`CLOUDINARY_API_SECRET` never exposed)
- `NEXT_PUBLIC_*` variables: only `CLOUDINARY_CLOUD_NAME` and `WEB3FORMS_KEY` are public — no secrets

---

## Database Schema (11 Tables — Neon PostgreSQL)

> Full DDL in `production-database-schema.md` (artifact). Summary:

| Table                | Purpose                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `admin_users`        | CMS login credentials (bcrypt hash)                                                          |
| `profile`            | Hero, About, name, role, location, avatar                                                    |
| `hero_stats`         | Stat rows for hero strip (value + label)                                                     |
| `social_links`       | GitHub, LinkedIn, Instagram, etc.                                                            |
| `projects`           | Project cards with image, links, `hidden` flag                                               |
| `project_tags`       | Many-to-one tags per project                                                                 |
| `experience`         | Work timeline items with `hidden` flag                                                       |
| `experience_bullets` | Per-experience bullet points                                                                 |
| `experience_links`   | Per-experience attached URLs                                                                 |
| `education`          | Education timeline with `hidden` flag                                                        |
| `skills`             | Skill groups + skill rows                                                                    |
| `settings`           | Key/value store: resumeUrl, navCtaLabel, siteTitle, siteDescription, contact._, visibility._ |

---

## Data Flow

### Public Site (Read Path)

```
Neon DB
  └─▶ getPortfolioData()  [src/lib/portfolio.ts]
        └─▶ unstable_cache(fn, ["portfolio"], { tags: ["portfolio"] })
              └─▶ src/app/page.tsx  (async Server Component)
                    └─▶ Hero / About / Projects / Experience / Education / Skills / Contact
                          (all receive data as props — no direct PORTFOLIO_DATA import)
```

### CMS Write Path

```
CMS Form (Client Component)
  └─▶ Server Action  [src/app/cms/(dashboard)/actions.ts]
        ├─▶ auth check: verifySession(cookies())
        ├─▶ zod.parse(formData)          ← input validation
        ├─▶ db.insert / update / delete  ← Drizzle ORM (parameterized)
        └─▶ revalidateTag("portfolio")   ← invalidates public cache
```

---

## File Structure (additions only)

```
src/
├── db/
│   ├── schema.ts          ← Drizzle schema (all 11 tables)
│   ├── index.ts           ← neon() pool + drizzle() instance
│   └── seed.ts            ← one-time seed from portfolio-fallback.ts
├── lib/
│   ├── auth.ts            ← signJWT, verifyJWT, hashPassword, comparePassword
│   ├── portfolio.ts       ← getPortfolioData() with unstable_cache
│   └── config.ts          ← centralized env validation (throws at startup if missing)
├── middleware.ts           ← edge JWT check for /cms/* except /cms/login
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── me/route.ts
│   │   └── upload/
│   │       └── sign/route.ts   ← Cloudinary signed upload token
│   └── cms/(dashboard)/
│       ├── actions.ts          ← ALL Server Actions (profile, projects, experience, etc.)
│       └── ...existing pages (now wired to actions)
└── components/
    └── cms/
        ├── ImageUpload.tsx     ← Cloudinary CldUploadWidget wrapper
        └── TiptapEditor.tsx    ← Rich text editor component
```

---

## Phase 1 — Foundation (DB + Auth)

> **Goal**: Login works. JWT cookie set. Middleware blocks /cms/* for unauthenticated.

- [x] Create Neon project at neon.tech → copy **pooled** `DATABASE_URL`
- [x] Install packages: `npm install @neondatabase/serverless drizzle-orm bcryptjs jose`
- [x] Install dev: `npm install -D drizzle-kit @types/bcryptjs`
- [x] Create `src/lib/config.ts` — validates all required env vars at startup
- [x] Create `src/db/schema.ts` — all 11 tables + relations + site settings
- [x] Create `src/db/index.ts` — `neon()` serverless HTTP client + `drizzle(sql, { schema })`
- [x] Run `npx drizzle-kit push` → applied schema directly to Neon PostgreSQL
- [x] Create `src/db/seed.ts` → reads `portfolio-fallback.ts`, inserts all rows + creates admin user
- [x] Run `npx tsx --env-file=.env src/db/seed.ts` → all tables and admin credentials populated
- [x] Create `src/lib/auth.ts`:
  - `signJWT(payload)` → `jose.SignJWT`, 24h expiry
  - `verifyJWT(token)` → `jose.jwtVerify`, returns payload or null
  - `hashPassword(pw)` → `bcrypt.hash(pw, 12)`
  - `comparePassword(pw, hash)` → `bcrypt.compare`
  - `getSession()` → reads `session_token` cookie, calls `verifyJWT`
- [x] Create `POST /api/auth/login/route.ts`:
  - Parse `{ email, password }` from JSON body
  - Compare bcrypt hash against `admin_users` table
  - On match: `signJWT()` → `Set-Cookie: session_token=<token>` (HttpOnly, Secure, SameSite=Lax)
  - On fail: 401 `{ error: "Invalid credentials" }`
- [x] Create `POST /api/auth/logout/route.ts` → clears `session_token` cookie
- [x] Create `GET /api/auth/me/route.ts` → returns `{ authenticated: true, user }` or 401
- [x] Create `src/middleware.ts`:
  - `export const config = { matcher: ["/cms/:path*"] }`
  - Edge JWT cookie verification — redirects unauthenticated users to `/cms/login`
- [x] Update `src/app/cms/login/page.tsx` → calls `/api/auth/login` endpoint
- [x] Update `AuthProvider.tsx` → verifies session via `/api/auth/me` and handles logout
- [x] **Test**: `npm run build` compiles 17 routes, dynamic API routes, and edge middleware with exit code 0.

---

## Phase 2 — CMS CRUD (Server Actions)

> **Goal**: Every CMS form persists to DB on Save. Data survives page refresh.

- [x] Create `src/app/cms/(dashboard)/actions.ts` with all mutations:
  - `saveProfile` → upsert `profile` + `hero` + `about` + `hero_stats`
  - `saveSettings` → upsert `settings` + `social_links` + `contact_settings` + visibility flags
  - `saveProjectsList` → atomic persist of reordered & updated projects + hidden flags
  - `saveExperienceList` → atomic persist of career positions + attached links + hidden flags
  - `saveEducationList` → atomic persist of academic history + hidden flags
  - `saveSkillsList` → atomic persist of categorized technical skills
  - Each action: `await requireAuth()` → Drizzle query → `revalidateTag("portfolio")`
- [x] Wire Profile page save + Server Component DB initial load → `ProfileClient`
- [x] Wire Settings page save + Server Component DB initial load → `SettingsClient`
- [x] Wire Projects page + Server Component DB initial load → `ProjectsClient`
- [x] Wire Experience page + Server Component DB initial load → `ExperienceClient`
- [x] Wire Education page + Server Component DB initial load → `EducationClient`
- [x] Wire Skills page + Server Component DB initial load → `SkillsClient`
- [x] Update Dashboard page → reads live counts from DB (not `PORTFOLIO_DATA`)
- [x] **Test**: Compiles all 17 routes with exit code 0.

---

## Phase 3 — Public Site Integration

> **Goal**: Public portfolio reads from DB. Edit in CMS → instantly reflected on live site.

- [x] Create `src/lib/portfolio.ts`:
  ```ts
  export const getPortfolioData = unstable_cache(
    async () => {
      /* SELECT from all tables, assemble PortfolioData */
    },
    ["portfolio"],
    { tags: ["portfolio"], revalidate: 3600 }
  );
  ```
- [x] Convert `src/app/page.tsx` to `async` Server Component — call `getPortfolioData()`
- [x] Pass `data` props to each section component (Hero, About, Projects, Experience, Education, Skills, Contact, Navbar, Footer)
- [x] Fallback safely to `PORTFOLIO_DATA` if prop is omitted or DB is offline
- [x] Public page respects `visibility` flags (sections, resume button, hidden projects/experience)
- [x] Navbar filters hidden nav items based on `visibility.sections`
- [x] `revalidateTag("portfolio")` called at end of every Server Action
- [x] **Test**: Full production build passes with dynamic data injection across all components.

---

## Phase 4 — Rich Media

> **Goal**: Image upload widget in CMS. Rich text editing with Tiptap.

### 4A — Cloudinary Image Uploads

- [x] Configure Cloudinary root folder `portfolio-page` in `src/lib/config.ts`
- [x] Create `POST /api/upload/sign/route.ts`:
  - `getSession()` check → 401 if unauth
  - Generate Cloudinary SHA-1 signed upload params using `CLOUDINARY_API_SECRET` and root folder `portfolio-page`
  - Return `{ signature, timestamp, cloudName, apiKey, folder }`
- [x] Create `POST /api/upload/route.ts`:
  - Direct server-side upload with file size & type validation
  - Uploads to `portfolio-page/${subfolder}` and returns secure url
- [x] Create `src/components/cms/ImageUpload.tsx`:
  - Drag & drop, direct file upload, preview, removal, and manual URL fallback
- [x] Replace image URL `<input>` in Profile page (`avatarUrl`, `aboutImageUrl`) with `<ImageUpload />`
- [x] Replace image URL `<input>` in Projects page (`image`) with `<ImageUpload />`

### 4B — Tiptap Rich Text

- [x] Install: `@tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-link`
- [x] Create `src/components/cms/TiptapEditor.tsx`:
  - Toolbar: Bold, Italic, Bullet List, Ordered List, Blockquote, Inline Code, Link, Undo/Redo
  - Dark theme styled to match CMS
  - Outputs clean HTML string with empty-tag normalization
  - `immediatelyRender: false` for SSR hydration safety
- [x] Create `src/components/ui/RichText.tsx`:
  - Safe rich text HTML / plain text renderer with unified site styling
- [x] Integrate `TiptapEditor` for `hero.intro` in Profile page
- [x] Integrate `TiptapEditor` for `about.lead`, `about.body`, `about.bodyExtra` in Profile page
- [x] Integrate `TiptapEditor` for project `description` in Projects page
- [x] Integrate `TiptapEditor` for experience `description` in Experience page
- [x] Integrate `TiptapEditor` for education `description` in Education page
- [x] Update `Hero.tsx`, `About.tsx`, `ProjectCard.tsx`, and `Timeline.tsx` to render formatted content via `<RichText />`
- [x] Create unified `CMSPageLayout` and apply across all 6 dashboard sections
- [x] Integrate Prettier (`.prettierrc`, `.prettierignore`, `npm run format`, `npm run format:check`)
- [x] Production build and TypeScript verification passing cleanly (0 errors)

---

## Environment Variables

Add to `.env.local` (dev) and Vercel dashboard (production):

- [ ] `DATABASE_URL` — Neon → Connection Details → **Pooled connection** string
- [ ] `JWT_SECRET` — `openssl rand -base64 32`
- [ ] `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` — your Cloudinary cloud name
- [ ] `CLOUDINARY_API_KEY` — from Cloudinary dashboard
- [ ] `CLOUDINARY_API_SECRET` — **never `NEXT_PUBLIC_`**
- [ ] `NEXT_PUBLIC_WEB3FORMS_KEY` — already in `.env` ✅

---

## What Stays Hardcoded (Never in CMS)

| Item                                                   | Why                |
| ------------------------------------------------------ | ------------------ |
| Section eyebrow labels ("About Me", "Work Experience") | Design language    |
| Nav anchor hrefs (`#about`, `#projects`)               | Structural routing |
| Contact form field labels                              | UI copy            |
| Animation configs (Framer Motion variants)             | Dev concern        |
| `NAV_ITEMS` href values in `src/data/navigation.ts`    | Static structure   |

---

## Security Checklist

- [ ] No `CLOUDINARY_API_SECRET` or `JWT_SECRET` in `NEXT_PUBLIC_*`
- [ ] All Server Actions call `verifySession()` before any DB write
- [ ] All DB queries use Drizzle ORM (parameterized) — zero raw string interpolation
- [ ] `HttpOnly; Secure; SameSite=Lax` on JWT cookie
- [ ] Error responses never leak internal details
- [ ] Cloudinary upload endpoint requires valid session before issuing signature
- [ ] Rate limit login route (Vercel Edge Config or simple in-memory counter)
- [ ] No `console.log` with secrets/tokens in production
- [ ] `src/lib/config.ts` throws at startup if any required env var is missing

---

## CMS Pre-Phase Work (All Done ✅)

| Feature                                                        | Location                     | Status |
| -------------------------------------------------------------- | ---------------------------- | ------ |
| Visibility toggles (sections, nav, resume button)              | Settings page                | ✅     |
| Per-project hide/show toggle                                   | Projects page                | ✅     |
| Per-experience hide/show toggle                                | Experience page              | ✅     |
| Per-education hide/show toggle                                 | Education page               | ✅     |
| Public page respects visibility flags                          | `app/page.tsx`               | ✅     |
| Navbar filters hidden sections                                 | `Navbar.tsx`                 | ✅     |
| Resume button respects visibility                              | `Hero.tsx`                   | ✅     |
| Projects filter hidden items                                   | `Projects.tsx`               | ✅     |
| Removed `color` / Image Fallback Gradient                      | Types, data, CMS, Card       | ✅     |
| Experience links Add/Remove buttons                            | `experience/page.tsx`        | ✅     |
| Profile page hints cleaned                                     | `profile/page.tsx`           | ✅     |
| Settings page hints cleaned                                    | `settings/page.tsx`          | ✅     |
| `hero.badge`, `hero.typewriterWords`, `hero.stats` CMS editors | `profile/page.tsx`           | ✅     |
| `navCtaLabel`, SEO, contact copy in Settings                   | `settings/page.tsx`          | ✅     |
| All public components wired to data                            | Hero, About, Contact, Navbar | ✅     |
