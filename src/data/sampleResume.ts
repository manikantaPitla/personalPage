import type { ResumeData } from "@/features/resume-builder/types";

export function createSampleResume(selectedTemplateSlug: string): ResumeData {
    return {
        personal: {
            fullName: "Manikanta Pitla",
            title: "Software Engineer",
            email: "contact@manikantapitla.in",
            phone: "+91 98765 000000",
            location: "Hyderabad, India",
            website: "manikantapitla.in",
            linkedin: "linkedin.com/in/manikantapitla",
            github: "github.com/manikantaPitla",
            summary:
                "Full-stack software engineer with 5+ years of experience designing high-throughput web applications, design systems, and cloud-native APIs. Focused on TypeScript, React, Next.js, and PostgreSQL with a track record of cutting latency and shipping reliable products.",
        },
        experience: [
            {
                id: "sample-exp-1",
                role: "Software Engineer",
                company: "CloudScale Systems",
                startDate: "2024-03",
                endDate: "",
                location: "Hyderabad, India",
                description:
                    "Architected a real-time analytics workspace in Next.js and TypeScript serving 120k+ monthly active users.\nReduced API p95 latency by 42% by introducing PostgreSQL composite indexes and edge caching.\nLed a 4-engineer squad to unify UI primitives into an accessible, WCAG AA component library.",
            },
            {
                id: "sample-exp-2",
                role: "Full-Stack Developer",
                company: "TechCraft Studio",
                startDate: "2022-07",
                endDate: "2024-02",
                location: "Remote",
                description:
                    "Built multi-tenant billing workflows and Stripe webhook orchestration processing $4M+ ARR.\nAutomated end-to-end Playwright test suites in CI, cutting production regressions by 60%.",
            },
        ],
        education: [
            {
                id: "sample-edu-1",
                institution: "JNTU Hyderabad",
                degree: "B.Tech",
                field: "Computer Science",
                startDate: "2018-08",
                endDate: "2022-05",
                gpa: "8.6 CGPA",
                description: "First Class with Distinction · Distributed Systems & Database Internals",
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
                url: "github.com/manikantaPitla/traceflow",
                techStack: "TypeScript, Next.js, PostgreSQL, OpenTelemetry",
                description:
                    "Lightweight trace visualizer supporting 50k+ spans/sec ingestion with zero-config CLI setup.\nAdopted by 1,800+ developers on GitHub with 95% test coverage across core parsers.",
            },
        ],
        selectedTemplateSlug,
        accentOverride: "",
    };
}
