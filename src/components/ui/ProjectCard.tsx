"use client";

import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import type { ProjectItem } from "@/types/portfolio";
import { useState } from "react";

export default function ProjectCard({ project }: { project: ProjectItem }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group bg-surface border border-border-custom rounded-xl overflow-hidden flex flex-col hover:border-accent/40 hover:-translate-y-1 hover:shadow-[0_6px_24px_var(--accent-glow)] transition-all duration-200 h-full shadow-sm">
      {/* Image */}
      <div className="relative aspect-video overflow-hidden bg-surface/50">
        {!imgError ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${project.color} flex items-center justify-center`}>
            <span className="text-4xl font-bold text-white/50">{project.number}</span>
          </div>
        )}
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {/* Year */}
        <span className="absolute top-3 right-3 text-xs font-bold bg-black/60 text-white backdrop-blur-sm px-2 py-0.5 rounded-full">
          {project.year}
        </span>
        {/* Number */}
        <span className="absolute top-3 left-3 text-xs font-black text-accent bg-background/80 backdrop-blur-sm px-2 py-0.5 rounded-full border border-border-custom/30">
          {project.number}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-foreground font-bold text-sm mb-0.5 group-hover:text-accent transition-colors duration-200">{project.title}</h3>
          <p className="text-text-muted text-xs font-medium mb-2">{project.category}</p>
          {project.description && (
            <p className="text-text-muted text-xs leading-[1.65] line-clamp-3">{project.description}</p>
          )}
        </div>

        {/* Links */}
        <div className="flex gap-2 mt-auto pt-2">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse text-xs font-semibold py-2 px-3 rounded-lg transition-colors duration-200 no-underline shadow-sm shadow-accent/10"
            id={`project-live-${project.number}`}
          >
            <ExternalLink size={12} />
            Live Demo
          </a>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} GitHub`}
            className="flex items-center justify-center px-3 py-2 border border-border-custom hover:border-accent hover:text-accent rounded-lg text-text-muted transition-colors duration-200"
          >
            <GithubIcon size={14} />
          </a>
        </div>
      </div>
    </article>
  );
}
