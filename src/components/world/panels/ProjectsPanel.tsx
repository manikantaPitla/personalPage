import { ArrowUpRight } from "lucide-react";
import RichText from "@/components/ui/RichText";
import { trackEvent } from "@/lib/analytics";
import type { WorldData } from "../types";

export default function ProjectsPanel({ data }: { data: WorldData }) {
  const projects = data.projects.filter((item) => item.isHidden !== true);

  return (
    <div className="flex flex-col gap-3">
      {projects.map((project) => (
        <article
          key={project.displayNumber}
          className="rounded-2xl border border-border-custom p-4"
        >
          <p className="font-mono text-[11px] text-text-muted mb-1">
            {project.year} · {project.category}
          </p>
          <h3 className="font-bold text-base leading-snug mb-1.5">{project.title}</h3>
          {project.description ? (
            <RichText
              content={project.description}
              className="text-text-muted text-[13px] leading-relaxed"
            />
          ) : null}
          <div className="flex flex-wrap gap-2 mt-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    name: "project_view_live",
                    params: { project_title: project.title, url: project.liveUrl },
                  })
                }
                className="btn-primary px-4 py-1.5 text-xs"
              >
                Live <ArrowUpRight size={12} />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    name: "project_view_code",
                    params: { project_title: project.title, url: project.githubUrl },
                  })
                }
                className="btn-ghost px-4 py-1.5 text-xs"
              >
                Code <ArrowUpRight size={12} />
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
