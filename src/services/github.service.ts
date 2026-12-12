import type { GitHubContributionsResponse, GitHubData, GitHubProfile, GitHubRepo } from "@/types/portfolio";

const GITHUB_API_BASE = "https://api.github.com";
const CONTRIBUTIONS_API_BASE = "https://github-contributions-api.jogruber.de/v4";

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
    "bg-accent", // 4
];

const currentYear = new Date().getFullYear();
export const GITHUB_YEARS = ["Last Year", String(currentYear), String(currentYear - 1), String(currentYear - 2), String(currentYear - 3)];

const getContributionsUrl = (username: string, year: string) => {
    const y = year === "Last Year" ? "last" : year;
    return `${CONTRIBUTIONS_API_BASE}/${username}?y=${y}`;
};

export const githubService = {
    async getPortfolioData(year: string, username = ""): Promise<GitHubData> {
        const githubUsername = username.trim();
        if (!githubUsername) {
            throw new Error("GitHub username is required.");
        }

        // Fetch profile and repos from GitHub API
        const [profileRes, reposRes] = await Promise.all([
            fetch(`${GITHUB_API_BASE}/users/${githubUsername}`),
            fetch(`${GITHUB_API_BASE}/users/${githubUsername}/repos?per_page=100`),
        ]);

        if (!profileRes.ok || !reposRes.ok) {
            throw new Error("Failed to fetch GitHub data");
        }

        const profile = (await profileRes.json()) as GitHubProfile;
        const repos = (await reposRes.json()) as GitHubRepo[];

        // Fetch contributions safely so any contributions API issue never breaks the entire section
        let contribData: GitHubContributionsResponse | null = null;
        try {
            const contribRes = await fetch(getContributionsUrl(githubUsername, year));
            if (contribRes.ok) {
                contribData = (await contribRes.json()) as GitHubContributionsResponse;
            }
        } catch (e) {
            console.warn("Contributions API fetch failed, falling back to empty grid:", e);
        }

        const totalStars = repos.reduce((acc, repo) => acc + repo.stargazers_count, 0);

        const totalKey = year === "Last Year" ? "lastYear" : year;
        const contributionsCount = contribData?.total?.[totalKey] ?? (contribData?.total ? Object.values(contribData.total)[0] : 0) ?? 0;

        const grid =
            contribData?.contributions?.map((day) => ({
                count: day.count,
                date: day.date,
                level: day.level,
            })) || [];

        return {
            publicRepos: profile.public_repos,
            totalStars,
            contributions: contributionsCount,
            username: profile.login,
            grid,
            repos: repos.sort((a, b) => b.stargazers_count - a.stargazers_count),
        };
    },
};
