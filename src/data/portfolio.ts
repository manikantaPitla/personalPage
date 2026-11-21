import type { UnifiedPortfolioData } from "@/types/portfolio";

export const PORTFOLIO_DATA: UnifiedPortfolioData = {
  name: "Manikanta Pitla",
  preferredName: "Mani",
  role: "Software Engineer",
  email: "pitlamanikanta81@gmail.com",
  location: "Hyderabad, India",
  workStatus: "Available for opportunities",
  githubUsername: "manikantaPitla",
  resumeUrl: "/Manikanta-Pitla-Resume.pdf",
  avatarUrl: "https://res.cloudinary.com/jvmkdwil/image/upload/v1791807364/mani-potrait.jpg",
  socials: [
    { label: "GitHub", url: "https://github.com/manikantaPitla" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/manikantapitla/" },
    { label: "Instagram", url: "https://www.instagram.com/mani_dynamic_/" },
  ],
  hero: {
    eyebrow: "Hello, I'm",
    experienceBadge: "1+ Years Experience",
    roles: ["Software Engineer", "React Developer", "React Native Developer"],
    intro:
      "Software Engineer with experience building production web and mobile apps using React, React Native, Next.js, Node.js and TypeScript. I care about clean interfaces, solid architecture and shipping things that actually work.",
    primaryCta: { label: "View Projects", url: "#projects" },
    secondaryCta: { label: "Resume", url: "/Manikanta-Pitla-Resume.pdf" },
    stats: [
      { value: "6+", label: "Projects" },
      { value: "1+", label: "Years Exp." },
      { value: "15+", label: "Technologies" },
      { value: "∞", label: "Curiosity" },
    ],
  },
  about: {
    lead: "I'm a software engineer based in Hyderabad. I build web and mobile apps using React, React Native, Node.js and PostgreSQL — mostly things that solve real problems and are easy to use.",
    content:
      "I started with small experiments, broke a lot of things, and gradually got better at building full systems. I've worked on REST APIs, dashboards, auth flows and mobile apps in a professional environment. I'm comfortable across the stack and like knowing how both ends connect.",
    contentSecondary:
      "Outside of work I keep experimenting — mostly with new tools, open-source code and the occasional side project that never quite gets finished.",
    photoUrl: "/mani-dev.png",
  },
  education: [
    {
      year: "Feb 2023 – Oct 2023",
      title: "Full Stack Development Program",
      institution: "NxtWave CCBP 4.0",
      description:
        "<ul><li>Specialized in MERN stack, Node.js, React, PostgreSQL, and REST API development</li><li>Hands-on building of production-grade web applications and frontend/backend integration</li></ul>",
      isHidden: false,
    },
    {
      year: "Aug 2019 – Jul 2022",
      title: "Bachelor of Computer Science (B.Sc)",
      institution: "Sri Sai Raghavendra Degree College, Nizamabad",
      description:
        "<ul><li>Graduated with CGPA: 7.48 / 10</li><li>Core coursework in Computer Science, Data Structures, Database Systems, and Web Fundamentals</li></ul>",
      isHidden: false,
    },
  ],
  experience: [
    {
      year: "Nov 2026 – Present",
      title: "Software Engineer-1",
      organization: "Free Time Hospitality",
      description:
        "<ul><li>Developing and maintaining production web and mobile applications using React and React Native</li><li>Building responsive, high-performance user interfaces and integrating backend APIs</li></ul>",
      links: [{ label: "LinkedIn", url: "https://www.linkedin.com/company/fthindia" }],
      isHidden: false,
    },
    {
      year: "Apr 2025 – May 2026",
      title: "Full Stack Developer",
      organization: "Maramungala Technologies",
      description:
        "<ul><li>Built production REST APIs using Node.js, Express.js, and NestJS with TypeORM across PostgreSQL, MySQL, and MongoDB for a B2G platform</li><li>Developed responsive web and mobile interfaces using React.js and React Native as the sole full-time developer on a 3-member team</li><li>Implemented JWT authentication, RBAC workflows, and Razorpay payment gateway integration with end-to-end ownership</li><li>Deployed and managed AWS infrastructure — S3, CloudFront, EC2 with SSL and domain configuration</li><li>Optimized performance through production debugging, modular architecture, and Git-based workflows</li></ul>",
      links: [
        { label: "Company Website", url: "https://maratech.in/" },
        {
          label: "LinkedIn",
          url: "https://www.linkedin.com/company/maramungala-technologies-private-limited",
        },
      ],
      isHidden: false,
    },
  ],
  skills: [
    {
      title: "Frontend",
      skills: [
        "HTML & CSS",
        "JavaScript",
        "TypeScript",
        "React",
        "Next.js",
        "React Native",
        "Tailwind CSS",
        "Redux",
      ],
    },
    {
      title: "Backend",
      skills: ["Node.js", "Express", "NestJS", "Python"],
    },
    {
      title: "Database & Cloud",
      skills: ["PostgreSQL", "MongoDB", "SQLite", "Firebase", "AWS"],
    },
    {
      title: "Tools & Workflow",
      skills: ["Git", "GitHub", "Linux", "Bootstrap"],
    },
  ],
  projects: [
    {
      displayNumber: "01",
      title: "VNoted",
      category: "Full Stack · React · AWS Serverless",
      year: "2026",
      description:
        "A note-taking app with rich text editing and serverless backend on AWS Lambda + S3. Built for personal use, now actually used daily.",
      liveUrl: "https://vnoted.manikantapitla.in/",
      githubUrl: "https://github.com/manikantaPitla/v-noted.git",
      imageUrl:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1778356973/manikanta-pitla/projects/vnoted.png",
      isHidden: false,
    },
    {
      displayNumber: "02",
      title: "We Connect",
      category: "Social Platform · React · Node.js",
      year: "2024",
      description:
        "A real-time social platform with posts, follows and messaging. React frontend, Node.js + Socket.io backend, PostgreSQL database.",
      liveUrl: "https://weconnectdev.netlify.app/",
      githubUrl: "https://github.com/manikantaPitla/we-connect",
      imageUrl:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495262/manikanta-pitla/projects/we-connect.webp",
      isHidden: false,
    },
    {
      displayNumber: "03",
      title: "Book Hub",
      category: "E-commerce · React · REST API",
      year: "2023",
      description:
        "Book browsing and shopping app with search, filters and cart. Consumes a third-party books API with a clean React UI.",
      liveUrl: "https://bookhub81.ccbp.tech/",
      githubUrl: "https://github.com/manikantaPitla/book-hub",
      imageUrl:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495260/manikanta-pitla/projects/book-hub.webp",
      isHidden: false,
    },
    {
      displayNumber: "04",
      title: "Python Patterns",
      category: "Educational · Python · Interactive UI",
      year: "2023",
      description:
        "Interactive visualiser for common Python programming patterns. Aimed at beginners learning loops, functions and logic.",
      liveUrl: "https://pythonpatterns.ccbp.tech/",
      githubUrl: "https://github.com/manikantaPitla/python-patterns",
      imageUrl:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495261/manikanta-pitla/projects/python-patterns.webp",
      isHidden: false,
    },
    {
      displayNumber: "05",
      title: "Tourism Guide",
      category: "Travel · HTML · CSS · Responsive",
      year: "2023",
      description:
        "A responsive travel guide site for Hyderabad. Showcases attractions, food and hotels with a clean layout. Pure HTML & CSS.",
      liveUrl: "https://visithyderabad.netlify.app/",
      githubUrl: "https://github.com/manikantaPitla/visit-hyderabad-tourism-website",
      imageUrl:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495262/manikanta-pitla/projects/tourism-page.webp",
      isHidden: false,
    },
    {
      displayNumber: "06",
      title: "Weather App",
      category: "Utility · JavaScript · OpenWeather API",
      year: "2023",
      description:
        "Searches current weather by city using the OpenWeather API. Shows temperature, humidity and conditions with a simple interface.",
      liveUrl: "https://manikantapitla.github.io/Weather-application/",
      githubUrl: "https://github.com/manikantaPitla/Weather-application",
      imageUrl:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495262/manikanta-pitla/projects/weather-app.webp",
      isHidden: false,
    },
  ],
  contact: {
    eyebrow: "Let's work together.",
    heading: "Have a good\nidea?",
    description:
      "Tell me a little about what you're building. I'll get back to you within 24 hours.",
    ctaLabel: "Send a message",
    footerNote: "",
  },
  config: {
    navCtaLabel: "Let's Talk",
    seoTitle: "Manikanta Pitla — Software Engineer",
    seoDescription:
      "Manikanta Pitla is a Software Engineer based in Hyderabad, specializing in building production web and mobile apps using React, React Native, Next.js, and TypeScript.",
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
