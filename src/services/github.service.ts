import { PORTFOLIO_DATA } from "@/data/portfolio";
import type {
  GitHubContributionsResponse,
  GitHubData,
  GitHubProfile,
  GitHubRepo,
} from "@/types/portfolio";

const GITHUB_API_BASE = "https://api.github.com";
const CONTRIBUTIONS_API_BASE = "https://github-contributions-api.deno.dev";

export const CONTRIBUTION_LEVEL_MAP: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export const CONTRIBUTION_LEVEL_CLASS = [
  "", // 0 — handled inline in component (bg-border-custom)
  "bg-accent/30", // 1
  "bg-accent/55", // 2
  "bg-accent/80", // 3
  "bg-accent",    // 4
];

export const GITHUB_YEARS = ["Last Year", "2024", "2023", "2022", "2021"];

const getContributionsUrl = (username: string, year: string) => {
  const yearParam = year === "Last Year" ? "" : `?year=${year}`;
  return `${CONTRIBUTIONS_API_BASE}/${username}.json${yearParam}`;
};

export const githubService = {
  async getPortfolioData(year: string): Promise<GitHubData> {
    const githubUsername = PORTFOLIO_DATA.githubUsername;

    const [profileRes, reposRes, contribRes] = await Promise.all([
      fetch(`${GITHUB_API_BASE}/users/${githubUsername}`),
      fetch(`${GITHUB_API_BASE}/users/${githubUsername}/repos?per_page=100`),
      fetch(getContributionsUrl(githubUsername, year)),
    ]);

    if (!profileRes.ok || !reposRes.ok) {
      throw new Error("Failed to fetch GitHub data");
    }

    const profile = (await profileRes.json()) as GitHubProfile;
    const repos = (await reposRes.json()) as GitHubRepo[];
    const contribData = contribRes.ok ? ((await contribRes.json()) as GitHubContributionsResponse) : null;
    
    // Calculate total stars across all repos
    const totalStars = repos.reduce((acc, repo) => acc + repo.stargazers_count, 0);
    
    // Map the grid points
    const grid =
      contribData?.contributions.flat().map((day) => ({
        count: day.contributionCount,
        date: day.date,
        level: CONTRIBUTION_LEVEL_MAP[day.contributionLevel] || 0,
      })) || [];

    return {
      publicRepos: profile.public_repos,
      totalStars,
      contributions: contribData?.totalContributions || 0,
      username: profile.login,
      grid,
      // Sort repos by stars descending
      repos: repos.sort((a, b) => b.stargazers_count - a.stargazers_count),
    };
  },
};
