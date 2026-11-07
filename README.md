# Portfolio — Manikanta Pitla

Personal portfolio website for **Manikanta Pitla**, Software Engineer based in Hyderabad, India.

Live site: [manikantapitla.in](https://manikantapitla.in)

## Tech Stack

- **Framework** — [Next.js](https://nextjs.org) (App Router, Turbopack)
- **Language** — [TypeScript](https://www.typescriptlang.org)
- **Styling** — [Tailwind CSS v4](https://tailwindcss.com) with custom design tokens
- **Animations** — [Framer Motion](https://www.framer.com/motion/)
- **Icons** — [Lucide React](https://lucide.dev)
- **Fonts** — Space Grotesk & DM Mono (via `next/font/google`)
- **Deployment** — [Vercel](https://vercel.com)

## Project Structure

```text
src/
├── app/            # Next.js App Router (layout, page, 404, robots, sitemap, globals.css)
├── components/
│   ├── layout/     # Global layout components (Navbar, Footer, SplashWrapper)
│   ├── sections/   # Page sections (Hero, About, Experience, Education, Skills, Projects, GitHub, Contact)
│   └── ui/         # UI elements (MorphingPortrait, ProjectCard, SectionHeader, ThemeToggle, Timeline, Typewriter)
├── data/           # Portfolio content & navigation definitions (portfolio-fallback.ts, navigation.ts)
├── services/       # External integrations (GitHub API client)
└── types/          # TypeScript definitions
public/             # Static assets, logos, and resume PDF
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm, pnpm, or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/manikantaPitla/personal-page.git

# Navigate into the project
cd personal-page

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Configuration & Content

All portfolio information (roles, experience, projects, skills, and links) is configured in:

```text
src/data/portfolio-fallback.ts
```

## Deployment

The application is deployed on **Vercel**. Any push to the `main` branch triggers an automated preview or production build.
