"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import type { ProjectItem } from "@/types/portfolio";
import RichText from "@/components/ui/RichText";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

export default function ProjectCard({ project }: { project: ProjectItem }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group glass glass-lift rounded-2xl overflow-hidden flex flex-col h-full p-2">
      {/* Image */}
      <div className="relative aspect-video overflow-hidden rounded-xl bg-surface/50">
        {!imgError && project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-accent-soft flex items-center justify-center">
            <span className="text-4xl font-bold text-accent/40">{project.displayNumber}</span>
          </div>
        )}
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {/* Year */}
        <span className="font-mono absolute top-3 right-3 text-xs font-bold bg-black/55 text-white backdrop-blur-md px-2.5 py-1 rounded-full">
          {project.year}
        </span>
        {/* Number */}
        <span className="font-mono absolute top-3 left-3 text-xs font-black text-accent bg-background/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-border-custom">
          {project.displayNumber}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-foreground font-bold text-base mb-0.5 group-hover:text-accent transition-colors duration-200">
            {project.title}
          </h3>
          <p className="font-mono text-text-muted text-xs font-medium mb-2">{project.category}</p>
          {project.description && (
            <RichText
              content={project.description}
              className="text-text-muted text-xs leading-[1.65] line-clamp-3"
            />
          )}
        </div>

        {/* Links */}
        <div className="flex gap-2 mt-auto pt-2">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Live Demo for ${project.title}`}
              onClick={() =>
                trackEvent({
                  name: "project_view_live",
                  params: { project_title: project.title, url: project.liveUrl },
                })
              }
              className="btn-primary px-4 py-2"
              id={`project-live-${project.displayNumber}`}
            >
              <ArrowUpRight size={16} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} GitHub`}
              onClick={() =>
                trackEvent({
                  name: "project_view_code",
                  params: { project_title: project.title, url: project.githubUrl },
                })
              }
              className="btn-ghost px-4 py-2"
            >
              <GithubIcon size={14} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
