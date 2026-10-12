import type { UnifiedPortfolioData } from "@/types/portfolio";

export const PORTFOLIO_DATA: UnifiedPortfolioData = {
  name: "Manikanta Pitla",
  shortName: "Mani",
  initials: "MP",
  role: "Full Stack Developer",
  email: "pitlamanikanta81@gmail.com",
  location: "Hyderabad, India",
  availability: "Open to Work",
  responseTime: "Replies within 24 hours",
  githubUsername: "manikantaPitla",
  resumeUrl: "https://drive.google.com/file/d/1ecQUNa7JY0ucyjZtm1mMnJN9RcRILuRe/view?usp=sharing",
  avatarUrl: "https://res.cloudinary.com/jvmkdwil/image/upload/v1791807364/mani-potrait.jpg",
  socials: [
    { label: "GitHub", href: "https://github.com/manikantaPitla" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/manikantapitla/" },
    { label: "Instagram", href: "https://www.instagram.com/mani_dynamic_/" },
  ],
  hero: {
    avatarUrl: "https://res.cloudinary.com/jvmkdwil/image/upload/v1791807364/mani-potrait.jpg",
    eyebrow: "Full Stack Developer",
    headline: "Building thoughtful products end to end.",
    intro: "Full Stack Developer with 1+ year of experience building production web apps using React, Next.js, NestJS and PostgreSQL. I care about clean interfaces, solid architecture and shipping things that actually work.",
    primaryCta: { label: "View Projects", href: "#projects" },
    secondaryCta: { label: "Get in Touch", href: "#contact" },
  },
  about: {
    headingName: "Manikanta",
    lead: "I'm a full stack developer based in Hyderabad. I build web and mobile apps using React, Node.js and PostgreSQL — mostly things that solve real problems and are easy to use.",
    body: "I started with small experiments, broke a lot of things, and gradually got better at building full systems. I've worked on REST APIs, dashboards, auth flows and mobile apps in a professional environment. I'm comfortable across the stack and like knowing how both ends connect.",
    stats: [
      { value: "6+", label: "Projects" },
      { value: "1+", label: "Years Exp." },
      { value: "15+", label: "Technologies" },
      { value: "∞", label: "Curiosity" },
    ],
    infoCards: [
      { label: "Experience", value: "1+ year" },
      { label: "Location", value: "Hyderabad, India" },
      { label: "Education", value: "BSc Computer Science" },
      { label: "Languages", value: "Telugu, Hindi, English" },
      { label: "Email", value: "pitlamanikanta81@gmail.com" },
      { label: "GitHub", value: "manikantaPitla" },
    ],
  },
  education: [
    {
      year: "Feb 2023 – Oct 2023",
      title: "Full Stack Development Program",
      subtitle: "NxtWave CCBP 4.0",
      bullets: [
        "Specialized in MERN stack, Node.js, React, PostgreSQL, and REST API development",
        "Hands-on building of production-grade web applications and frontend/backend integration",
      ],
    },
    {
      year: "Aug 2019 – Jul 2022",
      title: "Bachelor of Computer Science (B.Sc)",
      subtitle: "Sri Sai Raghavendra Degree College, Nizamabad",
      bullets: [
        "Graduated with CGPA: 7.48 / 10",
        "Core coursework in Computer Science, Data Structures, Database Systems, and Web Fundamentals",
      ],
    },
    // {
    //   year: "Jun 2017 – Mar 2019",
    //   title: "Intermediate (MPC)",
    //   subtitle: "Kshatriya Junior College, Armoor",
    //   bullets: [
    //     "Major subjects: Mathematics, Physics, and Chemistry",
    //   ],
    // },
    // {
    //   year: "Jun 2016 – Mar 2017",
    //   title: "Secondary School Certificate (SSC)",
    //   subtitle: "ZPHS, Yergatla",
    //   bullets: [
    //     "Completed secondary education with strong academic foundation",
    //   ],
    // },
  ],
  experience: [
    {
      year: "Apr 2025 – May 2026",
      title: "Full Stack Developer",
      subtitle: "Maramungala Technologies",
      bullets: [
        "Built production REST APIs using Node.js, Express.js, and NestJS with TypeORM across PostgreSQL, MySQL, and MongoDB for a B2G platform",
        "Developed responsive web and mobile interfaces using React.js and React Native as the sole full-time developer on a 3-member team",
        "Implemented JWT authentication, RBAC workflows, and Razorpay payment gateway integration with end-to-end ownership",
        "Deployed and managed AWS infrastructure — S3, CloudFront, EC2 with SSL and domain configuration",
        "Optimized performance through production debugging, modular architecture, and Git-based workflows",
      ],
      links: [
        { label: "Company Website", href: "https://maratech.in/" },
        { label: "LinkedIn", href: "https://www.linkedin.com/company/maramungala-technologies-private-limited" },
      ],
    },
  ],
  skills: [
    {
      title: "Frontend",
      skills: ["HTML & CSS", "JavaScript", "TypeScript", "React", "React Native", "Tailwind CSS", "Redux"],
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
      number: "01",
      title: "VNoted",
      category: "Full Stack · React · AWS Serverless",
      year: "2026",
      description: "A note-taking app with rich text editing and serverless backend on AWS Lambda + S3. Built for personal use, now actually used daily.",
      link: "https://vnoted.manikantapitla.in/",
      github: "https://github.com/manikantaPitla/v-noted.git",
      image: "https://res.cloudinary.com/df9fyawpk/image/upload/v1778356973/manikanta-pitla/projects/vnoted.png",
      color: "from-orange-400 to-orange-600",
    },
    {
      number: "02",
      title: "We Connect",
      category: "Social Platform · React · Node.js",
      year: "2024",
      description: "A real-time social platform with posts, follows and messaging. React frontend, Node.js + Socket.io backend, PostgreSQL database.",
      link: "https://weconnectdev.netlify.app/",
      github: "https://github.com/manikantaPitla/we-connect",
      image:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495262/manikanta-pitla/projects/we-connect.webp",
      color: "from-blue-300 to-indigo-500",
    },
    {
      number: "03",
      title: "Book Hub",
      category: "E-commerce · React · REST API",
      year: "2023",
      description: "Book browsing and shopping app with search, filters and cart. Consumes a third-party books API with a clean React UI.",
      link: "https://bookhub81.ccbp.tech/",
      github: "https://github.com/manikantaPitla/book-hub",
      image:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495260/manikanta-pitla/projects/book-hub.webp",
      color: "from-amber-200 to-amber-400",
    },
    {
      number: "04",
      title: "Python Patterns",
      category: "Educational · Python · Interactive UI",
      year: "2023",
      description: "Interactive visualiser for common Python programming patterns. Aimed at beginners learning loops, functions and logic.",
      link: "https://pythonpatterns.ccbp.tech/",
      github: "https://github.com/manikantaPitla/python-patterns",
      image:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495261/manikanta-pitla/projects/python-patterns.webp",
      color: "from-stone-600 to-stone-800",
    },
    {
      number: "05",
      title: "Tourism Guide",
      category: "Travel · HTML · CSS · Responsive",
      year: "2023",
      description: "A responsive travel guide site for Hyderabad. Showcases attractions, food and hotels with a clean layout. Pure HTML & CSS.",
      link: "https://visithyderabad.netlify.app/",
      github: "https://github.com/manikantaPitla/visit-hyderabad-tourism-website",
      image:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495262/manikanta-pitla/projects/tourism-page.webp",
      color: "from-emerald-200 to-teal-400",
    },
    {
      number: "06",
      title: "Weather App",
      category: "Utility · JavaScript · OpenWeather API",
      year: "2023",
      description: "Searches current weather by city using the OpenWeather API. Shows temperature, humidity and conditions with a simple interface.",
      link: "https://manikantapitla.github.io/Weather-application/",
      github: "https://github.com/manikantaPitla/Weather-application",
      image:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495262/manikanta-pitla/projects/weather-app.webp",
      color: "from-sky-200 to-blue-400",
    },
    {
      number: "07",
      title: "Legacy Portfolio",
      category: "Portfolio · React · Tailwind CSS",
      year: "2024",
      description: "My first portfolio site. Built with React and Tailwind. Now replaced by this one, but kept for reference.",
      link: "https://manikantapitla.netlify.app/",
      github: "https://github.com/manikantaPitla/personal-page",
      image:
        "https://res.cloudinary.com/df9fyawpk/image/upload/v1740495261/manikanta-pitla/projects/personal-page.webp",
      color: "from-violet-300 to-purple-500",
    },
  ],
  contact: {
    headline: "Let's work together.",
    ctaLabel: "Send a message",
    footerNote: "",
  },
};
