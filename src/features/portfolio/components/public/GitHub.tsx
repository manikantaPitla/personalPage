"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, GitFork, GitCommit, Loader2, ChevronDown, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import { githubActivityService, CONTRIBUTION_LEVEL_CLASS, GITHUB_YEARS } from "../../services/github-activity.service";
import type { GitHubData } from "../../types";
import SectionHeader from "@/components/ui/SectionHeader";
import { trackEvent } from "@/lib/analytics";

const days = 7;

// Language colour dots — extended set
const LANG_COLORS: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    CSS: "#563d7c",
    HTML: "#e34c26",
    Rust: "#dea584",
    Go: "#00ADD8",
    Java: "#b07219",
    "C++": "#f34b7d",
    Shell: "#89e051",
    Dart: "#00B4AB",
    Swift: "#ffac45",
    Kotlin: "#A97BFF",
};

export default function GitHubSection({ username = "" }: { username?: string }) {
    const [selectedYear, setSelectedYear] = useState(GITHUB_YEARS[0]);
    const [isReposOpen, setIsReposOpen] = useState(false);
    const [data, setData] = useState<GitHubData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            if (isMounted) {
                setIsLoading(true);
                setError(false);
            }
            try {
                const res = await githubActivityService.fetchActivity(selectedYear, username);
                if (isMounted) {
                    setData(res);
                    setIsLoading(false);
                }
            } catch (err) {
                console.error("Failed to load GitHub data", err);
                if (isMounted) {
                    setError(true);
                    setIsLoading(false);
                }
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [selectedYear, username]);

    const stats = [
        { icon: GitCommit, value: data ? `${data.contributions}+` : "---", label: "Contributions" },
        { icon: Star, value: data ? data.totalStars.toString() : "---", label: "Stars Earned" },
        { icon: GitFork, value: data ? data.publicRepos.toString() : "---", label: "Repositories" },
    ];

    return (
        <section id="github" className="py-24 bg-surface/30 text-foreground transition-colors duration-200">
            <div className="max-w-6xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14"
                >
                    <SectionHeader eyebrow="GitHub" title="Code, in the open." className="mb-0" />
                    {/* Profile pill — no arrow icon */}
                    <a
                        href={`https://github.com/${username}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() =>
                            trackEvent({
                                name: "github_profile_click",
                                params: { username: data?.username || username },
                            })
                        }
                        className="flex-shrink-0 self-start sm:self-end group inline-flex items-center gap-2.5 border border-border-custom hover:border-accent hover:bg-accent hover:text-white text-foreground px-5 py-2.5 text-sm font-semibold transition-all duration-300"
                    >
                        <GithubIcon size={15} />@{data?.username || username}
                    </a>
                </motion.div>

                {/* Top Stats */}
                <div className="grid md:grid-cols-3 gap-5 mb-10">
                    {stats.map((stat, i) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
                                className="bg-surface border border-border-custom p-6 flex items-center justify-between gap-4 shadow-sm hover:border-accent/30 transition-colors duration-300"
                            >
                                <div>
                                    <div className="text-4xl font-black tracking-tight text-foreground tabular-nums">{stat.value}</div>
                                    <div className="font-mono text-[11px] uppercase tracking-widest text-text-muted mt-1.5 font-semibold">{stat.label}</div>
                                </div>
                                <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                                    <Icon className="h-5 w-5 text-accent" strokeWidth={1.75} />
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Contribution Graph + Repos card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="bg-surface border border-border-custom shadow-sm overflow-hidden"
                >
                    {/* Graph header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 md:p-8 border-b border-border-custom">
                        <div>
                            <h3 className="font-bold text-xl text-foreground">Contribution graph</h3>
                            <p className="text-sm text-text-muted mt-0.5">Activity in {selectedYear}</p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-2">
                            {/* Year tabs */}
                            <div className="flex bg-background border border-border-custom p-1 gap-0.5">
                                {GITHUB_YEARS.map((year) => (
                                    <button
                                        key={year}
                                        onClick={() => {
                                            setSelectedYear(year);
                                            trackEvent({ name: "github_year_change", params: { year } });
                                        }}
                                        className={`text-[11px] px-3 py-1.5 font-semibold transition-all duration-200 whitespace-nowrap ${
                                            selectedYear === year ? "bg-accent text-white shadow-sm" : "text-text-muted hover:text-foreground"
                                        }`}
                                    >
                                        {year}
                                    </button>
                                ))}
                            </div>
                            {/* Legend — below tabs */}
                            <div className="font-mono flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                                Less
                                {[1, 2, 3, 4].map((lvl) => (
                                    <span key={lvl} className={`h-2.5 w-2.5 rounded-sm ${CONTRIBUTION_LEVEL_CLASS[lvl]}`} />
                                ))}
                                More
                            </div>
                        </div>
                    </div>

                    {/* Graph body */}
                    <div className="relative p-6 md:p-8 min-h-[120px]">
                        {isLoading && (
                            <div className="absolute inset-0 z-10 bg-surface/70 backdrop-blur-[2px] flex items-center justify-center">
                                <Loader2 className="h-6 w-6 animate-spin text-accent" />
                            </div>
                        )}

                        {error ? (
                            <div className="text-center py-10 text-text-muted border border-dashed border-border-custom rounded-xl bg-background/50">
                                Failed to load contribution data for {selectedYear}.
                            </div>
                        ) : (
                            <div className="overflow-x-auto scrollbar-thin pb-1">
                                <div className="grid grid-flow-col gap-[4px] min-w-max" style={{ gridTemplateRows: `repeat(${days}, minmax(0, 1fr))` }}>
                                    {(data?.grid || []).map((day, i) => (
                                        <div
                                            key={`${selectedYear}-${day.date}-${i}`}
                                            title={`${day.count} contribution${day.count !== 1 ? "s" : ""} on ${new Date(day.date + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`}
                                            className={`h-3 w-3 md:h-3.5 md:w-3.5 rounded-sm cursor-pointer transition-transform hover:scale-125 ${
                                                day.level === 0 ? "bg-border-custom dark:bg-border-custom/50" : CONTRIBUTION_LEVEL_CLASS[day.level]
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Repositories collapsible */}
                    <div className="border-t border-border-custom">
                        <button
                            onClick={() => setIsReposOpen(!isReposOpen)}
                            className="w-full flex items-center justify-between px-6 md:px-8 py-4 text-sm font-semibold text-foreground hover:bg-foreground/3 transition-colors duration-200 group"
                        >
                            <span className="flex items-center gap-2">
                                <ChevronDown className={`h-4 w-4 text-accent transition-transform duration-300 ${isReposOpen ? "rotate-180" : ""}`} />
                                {isReposOpen ? "Hide Repositories" : "Show All Repositories"}
                                <span className="text-xs text-text-muted font-normal">({data?.publicRepos || 0})</span>
                            </span>
                        </button>

                        {/* Repo grid */}
                        <div
                            className={`overflow-hidden transition-all duration-500 ease-in-out ${isReposOpen ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0"}`}
                        >
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6 md:p-8 pt-0">
                                {data?.repos?.map((repo) => (
                                    <a
                                        key={repo.id}
                                        href={repo.html_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={() =>
                                            trackEvent({
                                                name: "github_repo_click",
                                                params: { repo_name: repo.name, url: repo.html_url },
                                            })
                                        }
                                        className="group bg-background border border-border-custom p-4 hover:border-accent/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 flex flex-col gap-3"
                                    >
                                        {/* Repo name + view icon */}
                                        <div className="flex items-start justify-between gap-2">
                                            <h4 className="font-bold text-sm text-foreground group-hover:text-accent transition-colors leading-snug break-all">
                                                {repo.name}
                                            </h4>
                                            <ExternalLink
                                                size={13}
                                                className="flex-shrink-0 text-text-muted/50 group-hover:text-accent transition-colors mt-0.5"
                                            />
                                        </div>

                                        {/* Bottom row: language + star count */}
                                        <div className="flex items-center justify-between mt-auto">
                                            {repo.language ? (
                                                <span className="font-mono flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                                                    <span
                                                        className="h-2 w-2 rounded-full flex-shrink-0"
                                                        style={{ background: LANG_COLORS[repo.language] ?? "var(--accent)" }}
                                                    />
                                                    {repo.language}
                                                </span>
                                            ) : (
                                                <span />
                                            )}
                                            <span className="font-mono flex items-center gap-1 text-[11px] font-semibold text-text-muted">
                                                <Star size={11} className="text-accent" />
                                                {repo.stargazers_count}
                                            </span>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
