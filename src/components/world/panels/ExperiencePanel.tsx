import { ArrowUpRight } from "lucide-react";
import RichText from "@/components/ui/RichText";
import type { WorldData } from "../types";

export default function ExperiencePanel({ data }: { data: WorldData }) {
  const jobs = data.experience.filter((item) => item.isHidden !== true);
  const study =
    data.sections.education === false
      ? []
      : data.education.filter((item) => item.isHidden !== true);

  return (
    <div className="flex flex-col gap-3">
      {jobs.map((job) => (
        <article
          key={`${job.organization}-${job.year}`}
          className="rounded-2xl border border-border-custom p-4"
        >
          <p className="font-mono text-[11px] font-bold tracking-widest uppercase text-accent mb-1">
            {job.year}
          </p>
          <h3 className="font-bold text-base leading-snug">{job.title}</h3>
          <p className="text-accent text-sm font-medium mb-2">{job.organization}</p>
          <RichText
            content={job.description}
            className="text-text-muted text-[13px] leading-relaxed"
          />
          {job.links.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {job.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost px-3.5 py-1.5 text-xs"
                >
                  {link.label} <ArrowUpRight size={12} />
                </a>
              ))}
            </div>
          )}
        </article>
      ))}
      {study.length > 0 && (
        <h3 className="font-mono text-[11px] font-semibold tracking-widest uppercase text-text-muted mt-3">
          Education
        </h3>
      )}
      {study.map((item) => (
        <article
          key={`${item.institution}-${item.year}`}
          className="rounded-2xl border border-border-custom p-4"
        >
          <p className="font-mono text-[11px] font-bold tracking-widest uppercase text-accent mb-1">
            {item.year}
          </p>
          <h3 className="font-bold text-base leading-snug">{item.title}</h3>
          <p className="text-accent text-sm font-medium mb-2">{item.institution}</p>
          <RichText
            content={item.description}
            className="text-text-muted text-[13px] leading-relaxed"
          />
        </article>
      ))}
    </div>
  );
}
