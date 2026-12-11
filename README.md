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

## CMS structure

The CMS is a flat, dashboard-style app (solid `.card` surfaces, compact shadows) separate from the glass public site.

- `src/components/cms/nav.ts`: single source for the sidebar, breadcrumbs and command palette.
- `src/components/cms/ui/`: `Button`, `IconButton`, `Badge`, `EmptyState`, `SegmentedControl`.
- `src/components/cms/`: page shell (`CMSPageLayout`, `PageHeader`, `SaveAction`), form pieces (`FormField`, `CMSCard`, `ToggleSwitch`, `ListItemCard`) and the sidebar/topbar.
- `src/components/cms/list/` and `src/hooks/useListEditor.ts`: shared add, move, duplicate and delete logic for list pages.
- `src/components/cms/asset/`: one upload field (`AssetField`) used for images and PDFs.
- One folder per feature (`dashboard`, `settings`, `media`, `projects`, ...) keeps each page file a thin composition.

## Smooth theme and 3D world

The UI uses a soft, frosted-glass look. Functionality, data flow and the CMS are unchanged.

**Primary colour.** Set it in the CMS under Settings → Appearance, as before. It updates the whole site (buttons, glows, timeline, 3D world accents) with no code change.

**Look and feel.** Edit `src/config/design.ts`:

| Setting          | What it does                                                 |
| ---------------- | ------------------------------------------------------------ |
| `radiusScale`    | Multiplies every corner radius (0 = sharp, 1.4 = very round) |
| `glassBlur`      | Frosted-glass blur in px (0 turns it off)                    |
| `auroraStrength` | Strength of the soft coloured glow behind the page           |

Colours, shadows and the shared classes (`glass`, `glass-solid`, `glass-lift`, `btn-primary`, `btn-ghost`, `pill`, `field`, `band`) live in `src/app/globals.css`.

**3D world.** The `/world` route is an interactive island with a building for each section. It reads the same database content as the main site and respects the section-visibility toggles. It pins `three@0.128.0` so the lighting matches the approved design.

Code is in `src/components/world/`:

| Path | What it holds |
| --- | --- |
| `scene/` | The three.js scene, one file per concern: `island`, `buildings/` (one file per building), `nature`, `sky`, `lights`, `character`, `camera-rig`, and `index.ts` that wires them together |
| `panels/` | The content shown for each building |
| `World.tsx` | The page: composes the scene, labels, top bar, side sheet and list view |
| `useWorldScene.ts` | Starts and cleans up the scene |
| `WorldListView.tsx` | The same content as a plain list. It shows when 3D cannot start, or when the visitor picks "List view" |

**Adding your 3D character.** The world shows a built-in placeholder until a model is added. Put a `.glb` in `public/models/`, then set `modelUrl` in `src/config/world.ts` (for example `"/models/mani.glb"`). Height, facing direction and animation names are set in the same file. Clips named like `idle`, `walk` and `wave` are used if the model has them. If the file is missing or fails to load, the placeholder stays.

After pulling these changes, run `npm install` once so `package-lock.json` picks up `three` and `@types/three`.

## Deployment

The application is deployed on **Vercel**. Any push to the `main` branch triggers an automated preview or production build.
