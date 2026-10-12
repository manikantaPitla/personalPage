export type NavItem = {
  label: string;
  href: string;
};

export type SocialLink = {
  label: string;
  href: string;
};

export type ProjectItem = {
  number: string;
  title: string;
  category: string;
  year: string;
  description?: string;
  link: string;
  github: string;
  image: string;
  color: string;
};

export type SkillGroup = {
  title: string;
  skills: string[];
};

export type TimelineItem = {
  year: string;
  title: string;
  subtitle: string;
  detail?: string;
  bullets?: string[];
  links?: { label: string; href: string }[];
};

export type Stat = {
  value: string;
  label: string;
};

export type InfoCard = {
  label: string;
  value: string;
};

export type UnifiedPortfolioData = {
  name: string;
  shortName: string;
  initials: string;
  role: string;
  email: string;
  location: string;
  availability: string;
  responseTime: string;
  githubUsername: string;
  resumeUrl: string;
  avatarUrl?: string;
  socials: SocialLink[];
  hero: {
    eyebrow: string;
    headline: string;
    intro: string;
    avatarUrl?: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
  about: {
    headingName: string;
    lead: string;
    body: string;
    stats: Stat[];
    infoCards: InfoCard[];
  };
  education: TimelineItem[];
  experience: TimelineItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  contact: {
    headline: string;
    ctaLabel: string;
    footerNote: string;
  };
};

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
