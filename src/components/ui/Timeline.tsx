"use client";

import RichText from "@/components/ui/RichText";
import { trackEvent } from "@/lib/analytics";

export type TimelineEntry = {
  year: string;
  title: string;
  subtitle: string;
  description?: string;
  links?: { label: string; url: string }[];
};

export default function Timeline({ items }: { items: TimelineEntry[] }) {
  return (
    <div className="relative">
      {/* Vertical line — centered on the dot (left-[7px] = center of 16px dot) */}
      <div className="absolute left-[7px] top-4 bottom-4 w-px bg-gradient-to-b from-accent via-accent/40 to-transparent" />

      <div className="flex flex-col gap-6">
        {items.map((item, i) => (
          <div key={i} className="relative pl-10">
            {/* Dot — 16px glowing orb */}
            <div className="absolute left-0 top-7 w-4 h-4 rounded-full bg-accent shadow-[0_0_0_5px_var(--accent-soft),0_0_18px_var(--accent)]" />

            {/* Card */}
            <div className="glass glass-lift rounded-2xl p-6 md:p-7">
              <span className="font-mono inline-block text-xs font-bold tracking-widest uppercase text-accent mb-1.5">
                {item.year}
              </span>
              <h3 className="text-foreground font-bold text-lg leading-snug">{item.title}</h3>
              <p className="text-accent text-sm font-medium mb-3">{item.subtitle}</p>

              {/* Rich text description */}
              {item.description ? (
                <RichText
                  content={item.description}
                  className="text-text-muted text-sm leading-relaxed"
                />
              ) : null}

              {/* Links */}
              {item.links && item.links.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-5">
                  {item.links.map((link, j) => (
                    <a
                      key={j}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent({
                          name: "experience_link_click",
                          params: { title: item.title, organization: item.subtitle, url: link.url },
                        })
                      }
                      className="btn-ghost px-4 py-2 text-xs"
                    >
                      {link.label}
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="flex-shrink-0"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
