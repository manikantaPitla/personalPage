# Portfolio & CMS — Manikanta Pitla

A personal portfolio website, headless CMS studio, and browser-based Resume Studio built with Next.js 16, React 19, Neon PostgreSQL, Drizzle ORM, and Tailwind CSS v4.

- **Live Site**: [manikantapitla.in](https://manikantapitla.in)
- **CMS Studio**: `/cms`
- **Resume Builder**: `/resume-builder`
- **Architecture Documentation**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

---

## Features

### Public Portfolio (`/`)

- **Database-Driven Content**: Profile, hero roles/stats, biography, experience, education, skills, projects, contact copy, and socials loaded dynamically from PostgreSQL.
- **Dynamic Appearance & Theme**: Configurable dark/light/system default theme, dark and light accent color presets, custom typography, and live theme transitions synced across the app.
- **GitHub Activity & Repositories**: Live contributions calendar and repository cards via `githubActivityService`.
- **Contact Form & Analytics**: Contact form powered by Web3Forms with honeypot protection and optional GA4 measurement tracking.

### Resume Studio (`/resume-builder`)

- **Privacy-First Session Storage**: Resume entries live strictly in browser `sessionStorage` (`useResumeSession`) and are never persisted to the database.
- **CMS-Managed Templates**: Fetches published templates (`Modern`, `Classic`, `Minimal`) with customizable accent overrides, zoom controls, sample resume data, and A4 PDF print/export.

### CMS Studio (`/cms`)

- **Authentication & Two-Factor Security (MFA)**:
    - Email & password sign-in backed by `bcryptjs` + HS256 JWT HTTP-only session cookies (`jose`).
    - Optional TOTP Two-Factor Authentication (`otpauth` + AES-256-GCM encrypted secrets + QR enrollment via `qrcode`) and 8 single-use backup recovery codes.
    - Persistent PostgreSQL login/MFA rate limiting with security email alerts on lockouts.
- **Dashboard Analytics**: Content health progress checklist (`getPortfolioContentChecks`), Skills distribution chart (`recharts`), profile snapshot, and quick access shortcuts.
- **Rich Portfolio Editors**: TipTap rich-text editors, drag-and-drop Cloudinary image/PDF uploads, sortable collections, visibility toggles, and dirty-state **Save Changes** gating (`useDirtyState`) so unchanged sections cannot trigger redundant saves.
- **Media Library (`/cms/media`)**: Browse, search, filter, inspect, upload, delete assets, and create/delete Cloudinary folders.
- **Resume Templates (`/cms/templates`)**: Create, edit, publish, and set default templates used by `/resume-builder`.
- **Tabbed Site Settings (`/cms/settings`)**: Appearance & live component preview, section visibility & socials, SEO & GA4 analytics, and MFA security controls in a unified tabbed card.

---

## Tech Stack

| Area                         | Technology                                                                          |
| :--------------------------- | :---------------------------------------------------------------------------------- |
| **Framework**                | Next.js 16 (App Router, `proxy.ts`), React 19                                       |
| **Language**                 | TypeScript 5                                                                        |
| **Database & ORM**           | Neon PostgreSQL, Drizzle ORM                                                        |
| **Styling**                  | Tailwind CSS v4, CSS Custom Properties                                              |
| **UI & Charts**              | Radix UI, Framer Motion, Lenis Smooth Scroll, Recharts, Sonner                      |
| **Rich Text & Sanitization** | TipTap, `isomorphic-dompurify`, Zod                                                 |
| **Security & Auth**          | `jose` (JWT), `bcryptjs`, `otpauth` (TOTP), `qrcode`                                |
| **External Services**        | Cloudinary (Media), Web3Forms (Contact & Alerts), Vercel Analytics & Speed Insights |

---

## Getting Started

### Prerequisites

- Node.js 20+
- A Neon PostgreSQL database (or any PostgreSQL instance)

### 1. Clone & Install

```bash
git clone https://github.com/manikantaPitla/personalPage.git
cd personalPage
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure the environment variables in `.env`:

| Variable                            | Description                                                     | Required    |
| :---------------------------------- | :-------------------------------------------------------------- | :---------- |
| `DATABASE_URL`                      | Neon PostgreSQL connection string                               | Yes         |
| `JWT_SECRET`                        | Secret key for CMS session tokens (min 32 characters)           | Yes         |
| `ADMIN_EMAIL`                       | CMS admin login email                                           | Yes         |
| `ADMIN_PASSWORD`                    | CMS admin login password                                        | Yes         |
| `MFA_ENCRYPTION_KEY`                | 64-character hex key for AES-256-GCM encryption of TOTP secrets | Recommended |
| `NEXT_PUBLIC_WEB3FORMS_KEY`         | Web3Forms access key for contact form & security alerts         | Yes         |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (media uploads)                           | Optional    |
| `CLOUDINARY_API_KEY`                | Cloudinary API key                                              | Optional    |
| `CLOUDINARY_API_SECRET`             | Cloudinary API secret                                           | Optional    |
| `NEXT_PUBLIC_SITE_URL`              | Canonical site URL (e.g. `https://manikantapitla.in`)           | Optional    |

### 3. Customize Portfolio Data

Before seeding the database, update `src/data/portfolio.ts` with your details and links:

- **Identity & Links**: Name, role, bio, resume URL, GitHub username, and social profiles.
- **Showcase**: Projects, work experience, education, and skills.

> **Tip**: To keep personal details out of Git history, create `src/data/portfolio.local.ts` (ignored by Git). The database seeder detects and lets you choose it during seeding.

### 4. Database Setup

Push the database schema:

```bash
npm run db:push
```

Seed the initial portfolio data, resume templates, and admin user:

```bash
npm run db:seed
npm run db:seed-templates
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site, [http://localhost:3000/resume-builder](http://localhost:3000/resume-builder) for Resume Studio, or [http://localhost:3000/cms](http://localhost:3000/cms) for CMS Studio.

---

## Available Scripts

| Command                     | Description                                          |
| :-------------------------- | :--------------------------------------------------- |
| `npm run dev`               | Starts the Next.js development server                |
| `npm run build`             | Builds the app for production                        |
| `npm run start`             | Runs the production build                            |
| `npm run lint`              | Runs ESLint checks                                   |
| `npm run format`            | Formats code with Prettier                           |
| `npm run format:check`      | Checks code formatting                               |
| `npm run db:push`           | Applies Drizzle schema changes to PostgreSQL         |
| `npm run db:seed`           | Seeds database with portfolio content and admin user |
| `npm run db:seed-templates` | Seeds default Resume Studio templates                |
| `npm run reset-db`          | Wipes all tables and resets database with seed data  |
| `npm run db:studio`         | Opens the Drizzle database GUI visualizer            |

---

## Deployment

Deploy directly on [Vercel](https://vercel.com):

1. Push your repository to GitHub.
2. Import the project into Vercel.
3. Add all environment variables from `.env.example` in Vercel project settings.
4. Push schema and run seeds (`npm run db:push && npm run db:seed && npm run db:seed-templates`) against the production database.
5. Deploy.
