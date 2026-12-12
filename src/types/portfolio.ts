export type NavItem = {
    label: string;
    href: string;
    hidden?: boolean;
};

export type SocialLink = {
    label: string;
    url: string;
};

export type Stat = {
    value: string;
    label: string;
};

export type ProjectItem = {
    displayNumber: string;
    title: string;
    category: string;
    year: string;
    description: string;
    liveUrl: string;
    githubUrl: string;
    imageUrl: string;
    isHidden: boolean;
};

export type ExperienceLink = {
    label: string;
    url: string;
};

export type ExperienceItem = {
    year: string;
    title: string;
    organization: string;
    description: string;
    links: ExperienceLink[];
    isHidden: boolean;
};

export type EducationItem = {
    year: string;
    title: string;
    institution: string;
    description: string;
    isHidden: boolean;
};

export type SkillGroup = {
    title: string;
    skills: string[];
};

export type HeroData = {
    eyebrow: string;
    experienceBadge: string;
    roles: string[];
    intro: string;
    primaryCta: {
        label: string;
        url: string;
    };
    secondaryCta: {
        label: string;
        url: string;
    };
    stats: Stat[];
};

export type AboutData = {
    lead: string;
    content: string;
    contentSecondary: string;
    photoUrl: string;
};

export type ContactData = {
    eyebrow: string;
    heading: string;
    description: string;
    ctaLabel: string;
    footerNote: string;
};

export type SiteSectionsVisibility = {
    about: boolean;
    experience: boolean;
    education: boolean;
    skills: boolean;
    projects: boolean;
    github: boolean;
    contact: boolean;
};

export type AppearanceConfig = {
    accentColor: string;
    accentColorLight: string;
    fontBody: string;
    fontMono: string;
    defaultTheme: "dark" | "light" | "system";
    appearanceVersion: string;
};

export type AnalyticsConfig = {
    ga4MeasurementId: string;
    analyticsEnabled: boolean;
};

export type SiteConfig = {
    navCtaLabel: string;
    seoTitle: string;
    seoDescription: string;
    showResumeButton: boolean;
    sections: SiteSectionsVisibility;
    appearance: AppearanceConfig;
    analytics: AnalyticsConfig;
};

export type UnifiedPortfolioData = {
    name: string;
    preferredName: string;
    role: string;
    email: string;
    location: string;
    workStatus: string;
    githubUsername: string;
    resumeUrl: string;
    avatarUrl: string;
    logoText?: string;
    socials: SocialLink[];
    hero: HeroData;
    about: AboutData;
    contact: ContactData;
    projects: ProjectItem[];
    experience: ExperienceItem[];
    education: EducationItem[];
    skills: SkillGroup[];
    config: SiteConfig;
};

// ── GitHub Services Types ──
export type GitHubRepo = {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    homepage: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    fork: boolean;
    topics: string[];
    updated_at: string;
};

export type GitHubProfile = {
    login: string;
    public_repos: number;
    followers: number;
};

export type GitHubContributionsResponse = {
    total: Record<string, number>;
    contributions: {
        date: string;
        count: number;
        level: number;
    }[];
};

export type GitHubData = {
    publicRepos: number;
    totalStars: number;
    contributions: number;
    username: string;
    grid: { count: number; date: string; level: number }[];
    repos: GitHubRepo[];
};
