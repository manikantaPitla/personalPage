# personal-page

Personal portfolio site for **Manikanta Pitla** — Full Stack Developer.

Built with [Next.js](https://nextjs.org), [Tailwind CSS v4](https://tailwindcss.com), [Framer Motion](https://www.framer.com/motion/), and [Lucide React](https://lucide.dev).

## Tech Stack

- **Framework** — Next.js (App Router)
- **Styling** — Tailwind CSS v4, custom CSS variables
- **Animations** — Framer Motion
- **Fonts** — Space Grotesk, Inter (via `next/font`)
- **Deployment** — Netlify

## Project Structure

```
src/
├── app/            # Next.js app directory (layout, page, globals.css)
├── components/
│   ├── layout/     # Navbar, Footer
│   ├── sections/   # Hero, About, Experience, Education, Skills, Projects, GitHub, Contact
│   └── ui/         # Reusable components (SectionHeader, ProjectCard, Typewriter, etc.)
├── data/           # All portfolio content (portfolio.ts, navigation.ts)
├── services/       # GitHub API integration
└── types/          # TypeScript type definitions
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Customisation

All content (name, bio, projects, experience, skills, social links) lives in a single file:

```
src/data/portfolio.ts
```

Edit that file to update any information on the site.

## Deployment

Configured for [Netlify](https://netlify.com) via `netlify.toml`. Push to your connected branch to deploy automatically.
