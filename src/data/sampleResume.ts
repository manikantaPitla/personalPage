import type { ResumeData } from "@/types/resume";

export function createSampleResume(selectedTemplateSlug: string): ResumeData {
    return {
        personal: {
            fullName: "Alex Rivera",
            title: "Senior Full-Stack Engineer",
            email: "alex.rivera@example.com",
            phone: "+1 (415) 555-0192",
            location: "San Francisco, CA",
            website: "alexrivera.dev",
            linkedin: "linkedin.com/in/alexrivera",
            github: "github.com/alexrivera",
            summary:
                "Full-stack software engineer with 5+ years of experience designing high-throughput web applications, design systems, and cloud-native APIs. Focused on TypeScript, React, Next.js, and PostgreSQL with a track record of cutting latency and shipping reliable products.",
        },
        experience: [
            {
                id: "sample-exp-1",
                role: "Senior Software Engineer",
                company: "Verge Cloud",
                startDate: "2023-03",
                endDate: "",
                location: "San Francisco, CA",
                description:
                    "Architected a real-time analytics workspace in Next.js and TypeScript serving 120k+ monthly active users.\nReduced API p95 latency by 42% by introducing PostgreSQL composite indexes and edge caching.\nLed a 4-engineer squad to unify UI primitives into an accessible, WCAG AA component library.",
            },
            {
                id: "sample-exp-2",
                role: "Software Engineer",
                company: "Northstar Labs",
                startDate: "2020-07",
                endDate: "2023-02",
                location: "Remote",
                description:
                    "Built multi-tenant billing workflows and Stripe webhook orchestration processing $4M+ ARR.\nAutomated end-to-end Playwright test suites in CI, cutting production regressions by 60%.",
            },
        ],
        education: [
            {
                id: "sample-edu-1",
                institution: "University of California, Davis",
                degree: "B.S.",
                field: "Computer Science",
                startDate: "2016-09",
                endDate: "2020-06",
                gpa: "3.85",
                description: "Dean's Honors List · Distributed Systems & Database Internals",
            },
        ],
        skillGroups: [
            {
                id: "sample-skill-1",
                label: "Languages",
                skills: "TypeScript, JavaScript, Python, SQL, HTML/CSS",
            },
            {
                id: "sample-skill-2",
                label: "Frameworks & UI",
                skills: "React, Next.js, Node.js, Tailwind CSS, GraphQL",
            },
            {
                id: "sample-skill-3",
                label: "Infrastructure & Data",
                skills: "PostgreSQL, Drizzle ORM, Redis, Docker, AWS, Vercel",
            },
        ],
        projects: [
            {
                id: "sample-proj-1",
                name: "TraceFlow — Open-Source Request Profiler",
                url: "github.com/alexrivera/traceflow",
                techStack: "TypeScript, Next.js, PostgreSQL, OpenTelemetry",
                description:
                    "Lightweight trace visualizer supporting 50k+ spans/sec ingestion with zero-config CLI setup.\nAdopted by 1,800+ developers on GitHub with 95% test coverage across core parsers.",
            },
        ],
        selectedTemplateSlug,
        accentOverride: "",
    };
}
