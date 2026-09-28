"use client";

import type { FC } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Download } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import Typewriter from "@/components/ui/Typewriter";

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

const STATS = [
  { value: "6+", label: "Projects" },
  { value: "1+", label: "Years Exp." },
  { value: "15+", label: "Technologies" },
  { value: "∞", label: "Curiosity" },
];

export default function Hero() {
  const { name, availability, hero, location, email, socials } = PORTFOLIO_DATA;
  const filteredSocials = socials.filter((s) => ["GitHub", "LinkedIn"].includes(s.label));

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-center pt-24 pb-0 overflow-hidden bg-background text-foreground transition-colors duration-200"
    >
      {/* Background glow */}
      <div
        aria-hidden
        className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse at top right, var(--accent-glow) 0%, transparent 65%)" }}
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

            {/* Three concise badges */}
            <motion.div variants={fadeUp} className="flex items-center flex-wrap gap-2 mb-8">
              <span className="flex items-center gap-1.5 bg-accent-soft border border-accent/25 text-accent text-xs font-semibold px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                {availability}
              </span>
              <span className="flex items-center gap-1.5 text-text-muted text-xs border border-border-custom bg-surface px-3 py-1.5 rounded-full">
                <MapPin size={10} />
                {location}
              </span>
              <span className="text-text-muted text-xs border border-border-custom bg-surface px-3 py-1.5 rounded-full">
                1+ Years Experience
              </span>
            </motion.div>

            {/* Eyebrow */}
            <motion.p variants={fadeUp} className="text-text-muted text-sm font-medium tracking-widest uppercase mb-3">
              Hello, I&apos;m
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

            {/* Role with brackets in display font (capitalization preserved) */}
            <motion.div variants={fadeUp} className="flex items-center gap-3 mb-5">
              <div className="w-8 h-px bg-accent" />
              <span className="font-display text-base font-semibold tracking-wide">
                <span className="text-accent text-xl font-bold">[</span>
                <span className="text-foreground mx-1.5"><Typewriter words={["Full Stack Developer", "Frontend Developer", "Backend Developer"]} /></span>
                <span className="text-accent text-xl font-bold">]</span>
              </span>
            </motion.div>

            {/* Intro — max 3 lines, natural tone, wider max-width to close horizontal space gap */}
            <motion.p
              variants={fadeUp}
              className="text-text-muted text-base leading-[1.7] max-w-[65ch] mb-8"
            >
              {hero.intro}
            </motion.p>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3 mb-8">
              <a
                href="#projects"
                onClick={(e) => { e.preventDefault(); document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" }); }}
                id="hero-view-projects"
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-sm px-5 py-2.5 rounded-lg transition-all duration-200 no-underline hover:-translate-y-0.5 shadow-md shadow-accent/15 hover:shadow-lg hover:shadow-accent/25"
              >
                View Projects <ArrowRight size={14} />
              </a>
              <a
                href="https://drive.google.com/file/d/1ecQUNa7JY0ucyjZtm1mMnJN9RcRILuRe/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                id="hero-download-cv"
                className="inline-flex items-center gap-2 border border-border-custom hover:border-accent hover:text-accent text-text-muted font-semibold text-sm px-5 py-2.5 rounded-lg transition-all duration-200 no-underline hover:-translate-y-0.5 bg-surface/40"
              >
                <Download size={13} /> Download CV
              </a>
            </motion.div>

            {/* Social links */}
            <motion.div variants={fadeUp} className="flex items-center gap-2">
              {filteredSocials.map((link) => {
                const Icon = SOCIAL_ICONS[link.label] ?? GithubIcon;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-border-custom text-text-muted hover:text-accent hover:border-accent/50 hover:bg-accent-soft transition-all duration-200 no-underline"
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
            {/* Morphing bubble container */}
            <div className="relative w-[300px] h-[300px] sm:w-[360px] sm:h-[360px]">
              {/* Soft pulsing glow behind */}
              <div className="absolute inset-0 bg-accent opacity-10 dark:opacity-20 blur-md rounded-full animate-pulse" />
              {/* Morphing outer frame */}
              <div className="absolute inset-0 bg-accent-soft border border-accent/25 overflow-hidden animate-morph flex items-center justify-center shadow-2xl">
                {/* Morphing inner frame */}
                <div className="relative w-[96%] h-[96%] overflow-hidden bg-background animate-morph">
                  <Image
                    src="/portrait.webp"
                    alt={`${name}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 300px, 360px"
                    className="object-cover object-center scale-[1.08] translate-y-1.5"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.35 }}
          className="mt-16 lg:mt-20 grid grid-cols-2 sm:grid-cols-4 border-t border-border-custom"
        >
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`py-5 px-4 flex flex-col items-center text-center border-border-custom ${i < STATS.length - 1 ? "border-r" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""}`}
            >
              <span className="text-2xl font-bold text-accent leading-none mb-1">{stat.value}</span>
              <span className="text-text-muted text-xs uppercase tracking-wider font-medium">{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
