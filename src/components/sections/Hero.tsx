"use client";

import type { FC } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Box, MapPin, Download } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import Typewriter from "@/components/ui/Typewriter";
import MorphingPortrait from "@/components/ui/MorphingPortrait";
import HeroScene from "@/components/hero/HeroScene";
import { isHeroSceneArtwork } from "@/config/hero-scene";
import RichText from "@/components/ui/RichText";
import { trackEvent } from "@/lib/analytics";

const SOCIAL_ICONS: Record<string, FC<{ size?: number }>> = {
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
};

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

  const showResume = config.showResumeButton;
  const filteredSocials = socials.filter((s) => ["GitHub", "LinkedIn"].includes(s.label));

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-0 overflow-hidden text-foreground transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-6 w-full flex-1 flex flex-col justify-center py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-8 lg:gap-16 items-center">
          {/* ── Left content ── */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="order-2 lg:order-1"
          >
            {/* Badges */}
            <motion.div variants={fadeUp} className="flex items-center flex-wrap gap-2 mb-8">
              <span className="font-mono flex items-center gap-1.5 bg-accent-soft border border-accent/25 text-accent text-xs font-semibold px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                {workStatus}
              </span>
              <span className="pill font-mono text-text-muted text-xs px-3.5 py-1.5">
                <MapPin size={10} />
                {location}
              </span>
              <span className="pill font-mono text-text-muted text-xs px-3.5 py-1.5">
                {experienceBadge}
              </span>
            </motion.div>

            {/* Eyebrow */}
            <motion.p
              variants={fadeUp}
              className="font-mono text-text-muted text-sm font-medium tracking-widest uppercase mb-3"
            >
              {eyebrow}
            </motion.p>

            {/* Name */}
            <motion.h1
              variants={fadeUp}
              className="text-6xl sm:text-7xl lg:text-[5.5rem] font-bold leading-[0.93] tracking-tighter mb-5"
            >
              {name.split(" ")[0]}
              <br />
              <span className="text-accent">{name.split(" ")[1]}</span>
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
            <motion.div
              variants={fadeUp}
              className="text-text-muted text-base leading-[1.7] max-w-[65ch] mb-8"
            >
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
                className="btn-primary text-sm px-6 py-3"
              >
                {primaryCta.label} <ArrowRight size={14} />
              </a>
              {showResume && (
                <a
                  href={secondaryCta.url?.trim() || resumeUrl}
                  target={
                    (secondaryCta.url?.trim() || resumeUrl).startsWith("http") ||
                    (secondaryCta.url?.trim() || resumeUrl).endsWith(".pdf")
                      ? "_blank"
                      : undefined
                  }
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    trackEvent({ name: "resume_download", params: { location: "hero" } });
                    const targetUrl = secondaryCta.url?.trim() || resumeUrl;
                    if (targetUrl.startsWith("#")) {
                      e.preventDefault();
                      document.querySelector(targetUrl)?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  id="hero-download-cv"
                  className="btn-ghost text-sm px-6 py-3"
                >
                  <Download size={13} /> {secondaryCta.label}
                </a>
              )}
              <Link
                href="/world"
                id="hero-explore-world"
                onClick={() =>
                  trackEvent({ name: "hero_cta_click", params: { target: "3D World" } })
                }
                className="btn-ghost text-sm px-6 py-3"
              >
                <Box size={14} /> Explore my 3D world
              </Link>
            </motion.div>

            {/* Social links */}
            <motion.div variants={fadeUp} className="flex items-center gap-2">
              {filteredSocials.map((link) => {
                const Icon = SOCIAL_ICONS[link.label] ?? GithubIcon;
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
                    className="pill w-10 h-10 justify-center text-text-muted hover:text-accent hover:border-accent/50 transition-all duration-200 no-underline"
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
            className="order-1 lg:order-2 flex w-full justify-center lg:justify-end"
          >
            {isHeroSceneArtwork(avatarUrl) ? (
              <HeroScene name={name} />
            ) : (
              <MorphingPortrait name={name} src={avatarUrl} size="lg" />
            )}
          </motion.div>
        </div>

        {/* Stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.35 }}
          className="mt-16 lg:mt-20 grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {heroStats.map((stat) => (
            <div
              key={stat.label}
              className="glass rounded-2xl py-5 px-4 flex flex-col items-center text-center"
            >
              <span className="text-2xl font-bold text-accent leading-none mb-1">{stat.value}</span>
              <span className="font-mono text-text-muted text-xs uppercase tracking-wider font-medium">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
