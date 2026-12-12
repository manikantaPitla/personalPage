"use client";

import { motion } from "framer-motion";
import { ArrowRight, MapPin, Download } from "lucide-react";
import { SOCIAL_ICON_MAP, GithubIcon } from "@/components/ui/SocialIcons";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import Typewriter from "@/components/ui/Typewriter";
import MorphingPortrait from "@/components/ui/MorphingPortrait";
import RichText from "@/components/ui/RichText";
import { trackEvent } from "@/lib/analytics";

const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function Hero({ data }: { data: UnifiedPortfolioData }) {
    const {
        name,
        workStatus,
        location,
        resumeUrl,
        avatarUrl,
        socials,
        config,
        hero: { eyebrow, experienceBadge, roles, intro, primaryCta, secondaryCta, stats: heroStats },
    } = data;

    const resumeTarget = secondaryCta.url?.trim() || resumeUrl?.trim() || "";
    const showResume = config.showResumeButton && Boolean(resumeTarget);
    const activeSocials = socials.filter((s) => Boolean(s.url));

    return (
        <section
            id="hero"
            className="relative min-h-screen flex flex-col justify-center pt-24 pb-0 overflow-hidden bg-background text-foreground transition-colors duration-200"
        >
            {/* Background glow */}
            <div
                aria-hidden
                className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none"
                style={{
                    background: "radial-gradient(ellipse at top right, var(--accent-glow) 0%, transparent 65%)",
                }}
            />
            {/* Subtle grid */}
            <div
                aria-hidden
                className="absolute inset-0 pointer-events-none opacity-[0.012] dark:opacity-[0.025]"
                style={{
                    backgroundImage: "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
                    backgroundSize: "72px 72px",
                }}
            />

            <div className="max-w-6xl mx-auto px-6 w-full flex-1 flex flex-col justify-center py-16">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_360px] gap-12 lg:gap-20 items-center">
                    {/* ── Left content ── */}
                    <motion.div variants={stagger} initial="hidden" animate="show" className="order-2 lg:order-1">
                        {/* Badges */}
                        <motion.div variants={fadeUp} className="flex items-center flex-wrap gap-2 mb-8">
                            <span className="font-mono flex items-center gap-1.5 bg-accent-soft border border-accent/25 text-accent text-xs font-semibold px-3 py-1.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                                {workStatus}
                            </span>
                            <span className="font-mono flex items-center gap-1.5 text-text-muted text-xs border border-border-custom bg-surface px-3 py-1.5 rounded-full">
                                <MapPin size={10} />
                                {location}
                            </span>
                            <span className="font-mono text-text-muted text-xs border border-border-custom bg-surface px-3 py-1.5 rounded-full">
                                {experienceBadge}
                            </span>
                        </motion.div>

                        {/* Eyebrow */}
                        <motion.p variants={fadeUp} className="font-mono text-text-muted text-sm font-medium tracking-widest uppercase mb-3">
                            {eyebrow}
                        </motion.p>

                        {/* Name */}
                        <motion.h1 variants={fadeUp} className="text-6xl sm:text-7xl lg:text-[5.5rem] font-bold leading-[0.93] tracking-tighter mb-5">
                            {(() => {
                                const parts = name.trim().split(" ");
                                if (parts.length <= 1) return name;
                                const first = parts[0];
                                const rest = parts.slice(1).join(" ");
                                return (
                                    <>
                                        {first}
                                        <br />
                                        <span className="text-accent">{rest}</span>
                                    </>
                                );
                            })()}
                        </motion.h1>

                        {/* Role with brackets in display font */}
                        <motion.div variants={fadeUp} className="flex items-center gap-3 mb-5">
                            <div className="w-8 h-px bg-accent" />
                            <span className="font-mono text-base font-semibold tracking-wide">
                                <span className="text-accent text-xl font-bold">[</span>
                                <span className="text-foreground mx-1.5">
                                    <Typewriter words={roles} />
                                </span>
                                <span className="text-accent text-xl font-bold">]</span>
                            </span>
                        </motion.div>

                        {/* Intro */}
                        <motion.div variants={fadeUp} className="text-text-muted text-base leading-[1.7] max-w-[65ch] mb-8">
                            <RichText content={intro} />
                        </motion.div>

                        {/* CTAs */}
                        <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3 mb-8">
                            <a
                                href={primaryCta.url}
                                onClick={(e) => {
                                    trackEvent({ name: "hero_cta_click", params: { target: primaryCta.label } });
                                    if (primaryCta.url.startsWith("#")) {
                                        e.preventDefault();
                                        document.querySelector(primaryCta.url)?.scrollIntoView({ behavior: "smooth" });
                                    }
                                }}
                                id="hero-view-projects"
                                className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-sm px-5 py-2.5 transition-all duration-200 no-underline hover:-translate-y-0.5 shadow-md shadow-accent/15 hover:shadow-lg hover:shadow-accent/25"
                            >
                                {primaryCta.label} <ArrowRight size={14} />
                            </a>
                            {showResume && (
                                <a
                                    href={resumeTarget}
                                    target={resumeTarget.startsWith("http") || resumeTarget.endsWith(".pdf") ? "_blank" : undefined}
                                    rel="noopener noreferrer"
                                    onClick={(e) => {
                                        trackEvent({ name: "resume_download", params: { location: "hero" } });
                                        if (resumeTarget.startsWith("#")) {
                                            e.preventDefault();
                                            document.querySelector(resumeTarget)?.scrollIntoView({ behavior: "smooth" });
                                        }
                                    }}
                                    id="hero-download-cv"
                                    className="inline-flex items-center gap-2 border border-border-custom hover:border-accent hover:text-accent text-text-muted font-semibold text-sm px-5 py-2.5 transition-all duration-200 no-underline hover:-translate-y-0.5 bg-surface/40"
                                >
                                    <Download size={13} /> {secondaryCta.label}
                                </a>
                            )}
                        </motion.div>

                        {/* Social links */}
                        <motion.div variants={fadeUp} className="flex items-center gap-2">
                            {activeSocials.map((link) => {
                                const Icon = SOCIAL_ICON_MAP[link.label] ?? GithubIcon;
                                return (
                                    <a
                                        key={link.label}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={link.label}
                                        onClick={() =>
                                            trackEvent({
                                                name: "social_click",
                                                params: { platform: link.label, url: link.url, location: "hero" },
                                            })
                                        }
                                        className="w-8 h-8 flex items-center justify-center border border-border-custom text-text-muted hover:text-accent hover:border-accent/50 hover:bg-accent-soft transition-all duration-200 no-underline"
                                    >
                                        <Icon size={14} />
                                    </a>
                                );
                            })}
                        </motion.div>
                    </motion.div>

                    {/* ── Right: portrait (morphing bubble) ── */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] as const }}
                        className="order-1 lg:order-2 flex justify-center lg:justify-end"
                    >
                        <MorphingPortrait name={name} src={avatarUrl} size="lg" />
                    </motion.div>
                </div>

                {/* Stats strip */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.35 }}
                    className="mt-16 lg:mt-20 grid grid-cols-2 sm:grid-cols-4 border-t border-border-custom"
                >
                    {heroStats.map((stat, i) => (
                        <div
                            key={stat.label}
                            className={`py-5 px-4 flex flex-col items-center text-center border-border-custom ${i < heroStats.length - 1 ? "border-r" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""}`}
                        >
                            <span className="text-2xl font-bold text-accent leading-none mb-1">{stat.value}</span>
                            <span className="font-mono text-text-muted text-xs uppercase tracking-wider font-medium">{stat.label}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
