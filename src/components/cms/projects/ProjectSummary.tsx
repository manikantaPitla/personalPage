import { ExternalLink } from "lucide-react";
import RichSummary from "@/components/cms/list/RichSummary";
import { GithubIcon } from "@/components/ui/SocialIcons";
import type { ProjectItem } from "@/types/portfolio";

const linkClass = "inline-flex items-center gap-1 text-xs font-medium no-underline hover:underline";

/** Collapsed-state body of a project: description plus quick links. */
export default function ProjectSummary({ item }: { item: ProjectItem }) {
  if (!item.description && !item.liveUrl && !item.githubUrl) return null;

  return (
    <div className="space-y-2">
      <RichSummary html={item.description} />
      <div className="flex flex-wrap gap-4">
        {item.liveUrl && (
          <a
            href={item.liveUrl}
            target="_blank"
            rel="noreferrer"
            className={`${linkClass} text-accent`}
          >
            <ExternalLink size={12} /> Live site
          </a>
        )}
        {item.githubUrl && (
          <a
            href={item.githubUrl}
            target="_blank"
            rel="noreferrer"
            className={`${linkClass} text-text-muted hover:text-foreground`}
          >
            <GithubIcon size={12} /> Source code
          </a>
        )}
      </div>
    </div>
  );
}
