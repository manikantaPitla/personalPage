# Portfolio & CMS — Manikanta Pitla

A personal portfolio website with a headless CMS built with Next.js, React, Neon PostgreSQL, Drizzle ORM, and Tailwind CSS.

- **Live Site**: [manikantapitla.in](https://manikantapitla.in)
- **CMS Admin**: `/cms`

---

## Features

### Public Portfolio

- **Dynamic Content**: Profile, bio, projects, experience, education, skills, and social links loaded from the database.
- **Theme & Appearance**: Dark and light modes with custom accent colors.
- **Projects & Experience**: Filterable project gallery with live demo and GitHub links, along with career history.
- **GitHub Stats**: Live contribution activity and repository showcase.
- **Contact Form**: Direct messaging powered by Web3Forms.

### CMS Dashboard (`/cms`)

- **Authentication**: Admin login with secure JWT session cookies.
- **Content Management**: Update profile, bio, projects, work experience, education, and skills.
- **Section Controls**: Show or hide any section on the live site with a single toggle.
- **Design Settings**: Customize site colors and font styles from the dashboard.
- **Media Uploads**: Image upload and asset management via Cloudinary.

---

## Tech Stack

| Area                  | Technology                              |
| :-------------------- | :-------------------------------------- |
| **Framework**         | Next.js 16 (App Router), React 19       |
| **Language**          | TypeScript                              |
| **Database & ORM**    | Neon PostgreSQL, Drizzle ORM            |
| **Styling**           | Tailwind CSS v4                         |
| **Animations**        | Framer Motion, Lenis Smooth Scroll      |
| **CMS UI & Editor**   | TipTap, Radix UI, Sonner                |
| **Authentication**    | JWT (`jose`), bcryptjs                  |
| **External Services** | Web3Forms (Contact), Cloudinary (Media) |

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

| Variable                            | Description                                           | Required |
| :---------------------------------- | :---------------------------------------------------- | :------- |
| `DATABASE_URL`                      | Neon PostgreSQL connection string                     | Yes      |
| `JWT_SECRET`                        | Secret key for CMS session tokens (min 32 characters) | Yes      |
| `ADMIN_EMAIL`                       | CMS admin login email                                 | Yes      |
| `ADMIN_PASSWORD`                    | CMS admin login password                              | Yes      |
| `NEXT_PUBLIC_WEB3FORMS_KEY`         | Web3Forms access key for the contact form             | Yes      |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (media uploads)                 | Optional |
| `CLOUDINARY_API_KEY`                | Cloudinary API key                                    | Optional |
| `CLOUDINARY_API_SECRET`             | Cloudinary API secret                                 | Optional |
| `NEXT_PUBLIC_SITE_URL`              | Canonical site URL (e.g. `https://manikantapitla.in`) | Optional |

### 3. Customize Portfolio Data

Before seeding the database, update `src/data/portfolio.ts` with your details and links:

- **Identity & Links**: Name, role, bio, resume URL, GitHub username (for live contribution stats), and social profiles (GitHub, LinkedIn, Twitter/X, etc.).
- **Showcase**: Projects (with live demo and repository links), work experience, education, and skills.

> **Tip**: If you prefer to keep your personal details and links out of Git history, create `src/data/portfolio.local.ts` (automatically ignored by Git). The database seeder will automatically detect and prioritize it. You can also update all content and links anytime through the CMS dashboard.

### 4. Database Setup

Push the database schema:

```bash
npm run db:push
```

Seed the initial portfolio data and admin user:

```bash
npm run db:seed
```

> **Note**: If `src/data/portfolio.local.ts` exists, the seeder prompts you to choose between your local personal dataset and the open-source starter template.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the portfolio, or [http://localhost:3000/cms](http://localhost:3000/cms) to access the CMS.

---

## Available Scripts

| Command                | Description                                          |
| :--------------------- | :--------------------------------------------------- |
| `npm run dev`          | Starts the Next.js development server                |
| `npm run build`        | Builds the app for production                        |
| `npm run start`        | Runs the production build                            |
| `npm run lint`         | Runs ESLint checks                                   |
| `npm run format`       | Formats code with Prettier                           |
| `npm run format:check` | Checks code formatting                               |
| `npm run db:push`      | Applies schema changes to the database               |
| `npm run db:seed`      | Seeds database with portfolio content and admin user |
| `npm run reset-db`     | Wipes all tables and resets database with seed data  |
| `npm run db:studio`    | Opens the Drizzle database GUI visualizer            |

---

## Deployment

Deploy directly on [Vercel](https://vercel.com):

1. Push your repository to GitHub.
2. Import the project into Vercel.
3. Add the environment variables from your `.env` file in the Vercel project settings.
4. Deploy.
