import type { UnifiedPortfolioData } from "@/features/portfolio/types";

export const PORTFOLIO_DATA: UnifiedPortfolioData = {
    name: "Manikanta Pitla",
    preferredName: "Mani",
    role: "Full-Stack Software Engineer",
    email: "contact@manikantapitla.in",
    location: "Hyderabad, India",
    workStatus: "Software Engineer",
    githubUsername: "manikantaPitla",
    resumeUrl: "",
    avatarUrl: "https://res.cloudinary.com/jvmkdwil/image/upload/v1796041342/hero-image.png",
    logoText: "MP",
    socials: [
        { label: "GitHub", url: "https://github.com/manikantaPitla" },
        { label: "LinkedIn", url: "https://www.linkedin.com" },
    ],
    hero: {
        eyebrow: "Hello, I'm",
        experienceBadge: "Engineering & Architecture",
        roles: ["Software Engineer", "Full-Stack Developer", "Systems Architect"],
        intro: "Software Engineer with experience building scalable web and mobile applications using React, Next.js, TypeScript, and distributed backend systems. Focused on clean architecture and high-performance user interfaces.",
        primaryCta: { label: "View Projects", url: "#projects" },
        secondaryCta: { label: "Resume", url: "" },
        stats: [
            { value: "5+", label: "Projects" },
            { value: "2+", label: "Years Exp." },
            { value: "15+", label: "Technologies" },
            { value: "∞", label: "Curiosity" },
        ],
    },
    about: {
        lead: "I build robust, resilient web systems and clean reactive user interfaces that deliver exceptional digital experiences.",
        content:
            "Passionate about end-to-end full-stack development, distributed databases, and performant web architecture. Experienced across frontend engineering, REST/GraphQL APIs, and modern cloud deployment pipelines.",
        contentSecondary: "Actively exploring distributed system patterns, open-source software, and modern web application frameworks.",
        photoUrl: "https://res.cloudinary.com/jvmkdwil/image/upload/v1796041434/about-image.png",
    },
    education: [
        {
            year: "2019 – 2022",
            title: "Bachelor of Computer Science",
            institution: "University Institute of Technology",
            description:
                "<ul><li>Core coursework in Data Structures, Algorithms, Database Systems, and Distributed Computing.</li><li>Focused on practical software engineering and full-stack architectures.</li></ul>",
            isHidden: false,
        },
    ],
    experience: [
        {
            year: "2024 – Present",
            title: "Software Engineer",
            organization: "Tech Solutions Inc.",
            description:
                "<ul><li>Architecting and maintaining production web applications using Next.js and TypeScript.</li><li>Building scalable backend microservices with PostgreSQL and Node.js.</li></ul>",
            links: [{ label: "Company", url: "https://manikantapitla.in" }],
            isHidden: false,
        },
        {
            year: "2023 – 2024",
            title: "Full-Stack Developer",
            organization: "Digital Innovations Lab",
            description:
                "<ul><li>Developed responsive frontend client interfaces using React and modern CSS styling.</li><li>Implemented secure REST APIs and database schemas with relational PostgreSQL.</li></ul>",
            links: [{ label: "Website", url: "https://manikantapitla.in" }],
            isHidden: false,
        },
    ],
    skills: [
        {
            title: "Frontend",
            skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "JavaScript", "HTML & CSS"],
        },
        {
            title: "Backend & Systems",
            skills: ["Node.js", "Express", "NestJS", "Python", "REST APIs"],
        },
        {
            title: "Database & Cloud",
            skills: ["PostgreSQL", "Drizzle ORM", "Neon DB", "Redis", "Docker", "AWS"],
        },
        {
            title: "Tools & Workflow",
            skills: ["Git", "GitHub", "Linux", "Turbopack", "CI/CD"],
        },
    ],
    projects: [
        {
            displayNumber: "01",
            title: "Cloud Note Platform",
            category: "Full Stack · Next.js · Cloud Architecture",
            year: "2025",
            description: "A full-stack collaborative application with rich text editing, secure authentication, and real-time database synchronization.",
            liveUrl: "https://manikantapitla.in",
            githubUrl: "https://github.com",
            imageUrl: "",
            isHidden: false,
        },
        {
            displayNumber: "02",
            title: "Real-time Connect Hub",
            category: "Web Platform · Node.js · WebSockets",
            year: "2024",
            description: "Real-time social communication and collaborative feeds with instant messaging and relational data models.",
            liveUrl: "https://manikantapitla.in",
            githubUrl: "https://github.com",
            imageUrl: "",
            isHidden: false,
        },
        {
            displayNumber: "03",
            title: "DevMetrics Explorer",
            category: "Analytics & Developer Tools",
            year: "2024",
            description: "Interactive dashboard for visualizing developer repository metrics, commit timelines, and performance benchmarks.",
            liveUrl: "https://manikantapitla.in",
            githubUrl: "https://github.com",
            imageUrl: "",
            isHidden: false,
        },
    ],
    contact: {
        eyebrow: "Let's Connect",
        heading: "Have a project in mind?",
        description: "Feel free to reach out for collaborations, questions, or opportunities.",
        ctaLabel: "Send Message",
        footerNote: "· Built with Next.js & Drizzle ORM",
    },
    config: {
        navCtaLabel: "Let's Talk",
        seoTitle: "Manikanta Pitla — Software Engineer",
        seoDescription: "Manikanta Pitla is a Software Engineer specializing in modern web architecture, Next.js, and TypeScript.",
        showResumeButton: true,
        sections: {
            about: true,
            experience: true,
            education: true,
            skills: true,
            projects: true,
            github: true,
            contact: true,
        },
        appearance: {
            accentColor: "#f97316",
            accentColorLight: "#ea580c",
            fontBody: "Space Grotesk",
            fontMono: "DM Mono",
            defaultTheme: "dark" as const,
            appearanceVersion: "",
        },
        analytics: {
            ga4MeasurementId: "",
            analyticsEnabled: true,
        },
    },
};
