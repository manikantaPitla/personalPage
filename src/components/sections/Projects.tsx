"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import ProjectCard from "@/components/ui/ProjectCard";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { GithubIcon } from "@/components/ui/SocialIcons";

export default function Projects() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const { projects } = PORTFOLIO_DATA;

  return (
    <section id="projects" className="py-24 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header row */}
        <div ref={ref} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
          <SectionHeader
            eyebrow="Projects"
            title="Things I've Built"
            subtitle="A selection spanning full-stack apps, mobile, and tools."
            className="mb-0"
          />
          <motion.a
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            href={PORTFOLIO_DATA.socials.find((s) => s.label === "GitHub")?.href || `https://github.com/${PORTFOLIO_DATA.githubUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            id="projects-github-cta"
            className="flex-shrink-0 self-start sm:self-end flex items-center gap-2 border border-border-custom hover:border-accent hover:text-accent text-text-muted text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors duration-200 no-underline bg-surface/50"
          >
            <GithubIcon size={14} />
            GitHub
          </motion.a>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project, i) => (
            <motion.div
              key={project.number}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.07 }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
