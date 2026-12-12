"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import type { ProjectItem } from "@/features/portfolio/types";
import RichText from "@/components/ui/RichText";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

export default function ProjectCard({ project }: { project: ProjectItem }) {
    const [imgError, setImgError] = useState(false);

    return (
        <article className="group bg-surface border border-border-custom overflow-hidden flex flex-col hover:border-accent/40 hover:-translate-y-1 hover:shadow-[0_6px_24px_var(--accent-glow)] transition-all duration-200 h-full shadow-sm">
            {/* Image */}
            <div className="relative aspect-video overflow-hidden bg-surface/50">
                {!imgError && project.imageUrl ? (
                    <Image
                        src={project.imageUrl}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="w-full h-full bg-surface flex items-center justify-center border-b border-border-custom">
                        <span className="text-4xl font-bold text-text-muted/20">{project.displayNumber}</span>
                    </div>
                )}
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {/* Year */}
                <span className="font-mono absolute top-3 right-3 text-xs font-bold bg-black/60 text-white backdrop-blur-sm px-2 py-0.5">{project.year}</span>
                {/* Number */}
                <span className="font-mono absolute top-3 left-3 text-xs font-black text-accent bg-background/80 backdrop-blur-sm px-2 py-0.5 border border-border-custom/30">
                    {project.displayNumber}
                </span>
            </div>

            {/* Body */}
            <div className="p-5 flex flex-col gap-3 flex-1">
                <div>
                    <h3 className="text-foreground font-bold text-sm mb-0.5 group-hover:text-accent transition-colors duration-200">{project.title}</h3>
                    <p className="font-mono text-text-muted text-xs font-medium mb-2">{project.category}</p>
                    {project.description && <RichText content={project.description} className="text-text-muted text-xs leading-[1.65] line-clamp-3" />}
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
                            className="flex items-center justify-center bg-accent hover:bg-accent-hover text-text-inverse px-3 py-2 transition-colors duration-200 no-underline shadow-sm shadow-accent/10"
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
                            className="flex items-center justify-center px-3 py-2 border border-border-custom hover:border-accent hover:text-accent text-text-muted transition-colors duration-200"
                        >
                            <GithubIcon size={14} />
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}
