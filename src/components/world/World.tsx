"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Download, X } from "lucide-react";
import RichText from "@/components/ui/RichText";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useTheme } from "@/components/ui/ThemeProvider";
import { trackEvent } from "@/lib/analytics";
import { createWorld, type WorldHandle } from "./scene";
import type { WorldData, WorldId } from "./types";

const LABELS: Record<WorldId, string> = {
  about: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  contact: "Contact",
};

const KICKERS: Record<WorldId, string> = {
  about: "The house",
  experience: "The office",
  skills: "The tower",
  projects: "The workshop",
  contact: "The mailbox",
};

function readAccent(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  return value || "#f97316";
}

function Panel({ id, data }: { id: WorldId; data: WorldData }) {
  const [copied, setCopied] = useState(false);

  if (id === "about") {
    const { lead, content, contentSecondary } = data.about;
    return (
      <div className="flex flex-col gap-4">
        <RichText
          content={lead}
          className="text-foreground/90 text-[0.95rem] leading-[1.7] font-medium"
        />
        <RichText content={content} className="text-text-muted text-sm leading-[1.7]" />
        {contentSecondary ? (
          <RichText content={contentSecondary} className="text-text-muted text-sm leading-[1.7]" />
        ) : null}
        <ul className="flex flex-wrap gap-2 list-none p-0 m-0 pt-1">
          {[data.role, data.location].filter(Boolean).map((chip) => (
            <li
              key={chip}
              className="font-mono text-[12px] text-text-muted px-3 py-1.5 rounded-full border border-border-custom"
            >
              {chip}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (id === "experience") {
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

  if (id === "skills") {
    return (
      <div className="flex flex-col gap-5">
        {data.skills.map((group) => (
          <div key={group.title}>
            <h3 className="font-mono text-[11px] font-semibold tracking-widest uppercase text-text-muted mb-2.5">
              {group.title}
            </h3>
            <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
              {group.skills.map((skill) => (
                <li
                  key={skill}
                  className="font-mono text-[12px] text-text-muted px-3 py-1.5 rounded-full border border-border-custom"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (id === "projects") {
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

  const { heading, description } = data.contact;
  const copyEmail = (): void => {
    navigator.clipboard
      .writeText(data.email)
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="font-bold text-lg leading-snug whitespace-pre-line">{heading}</p>
      <p className="text-text-muted text-sm leading-relaxed">{description}</p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="font-mono text-[13px] px-3 py-2 rounded-xl border border-border-custom break-all select-all">
          {data.email}
        </code>
        <button
          type="button"
          onClick={copyEmail}
          className="btn-ghost px-4 py-2 text-xs cursor-pointer"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.socials.map((s) => (
          <a
            key={s.label}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent({
                name: "social_click",
                params: { platform: s.label, url: s.url, location: "contact" },
              })
            }
            className="btn-ghost px-4 py-2 text-xs"
          >
            {s.label} <ArrowUpRight size={12} />
          </a>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Link href="/#contact-form" className="btn-primary px-5 py-2.5 text-sm">
          Open the contact form <ArrowUpRight size={14} />
        </Link>
        {data.showResumeButton && data.resumeUrl && (
          <a
            href={data.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent({ name: "resume_download", params: { location: "navbar" } })}
            className="btn-ghost px-5 py-2.5 text-sm"
          >
            <Download size={14} /> Resume
          </a>
        )}
      </div>
    </div>
  );
}

export default function World({ data }: { data: WorldData }) {
  const { theme } = useTheme();
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Partial<Record<WorldId, HTMLButtonElement | null>>>({});
  const worldRef = useRef<WorldHandle | null>(null);
  const themeRef = useRef(theme);
  const [active, setActive] = useState<WorldId | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const enabled = useMemo<WorldId[]>(() => {
    const { sections } = data;
    const all: WorldId[] = ["about", "experience", "skills", "projects", "contact"];
    return all.filter((id) => {
      if (id === "experience") return sections.experience !== false || sections.education !== false;
      return sections[id] !== false;
    });
  }, [data]);

  const select = useCallback((id: WorldId | null) => {
    setActive(id);
    if (id) trackEvent({ name: "nav_link_click", params: { section: `3D World: ${LABELS[id]}` } });
  }, []);

  // Create the scene once.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    try {
      worldRef.current = createWorld({
        container: host,
        labels: labelRefs.current,
        enabled,
        accent: readAccent(),
        dark: themeRef.current === "dark",
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onSelect: (id) => select(id),
      });
      setReady(true);
    } catch (error) {
      console.error("3D world could not start", error);
      setFailed(true);
    }
    return () => {
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, [enabled, select]);

  useEffect(() => {
    themeRef.current = theme;
    worldRef.current?.setDark(theme === "dark");
  }, [theme]);

  useEffect(() => {
    worldRef.current?.setPanelOpen(active !== null);
    worldRef.current?.focus(active);
  }, [active, ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden text-foreground">
      <div ref={hostRef} className="absolute inset-0" />

      {/* Floating labels over each building */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {enabled.map((id) => (
          <button
            key={id}
            ref={(el) => {
              labelRefs.current[id] = el;
            }}
            type="button"
            onClick={() => select(id)}
            data-active={active === id}
            className="pointer-events-auto absolute left-0 top-0 pill px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap will-change-transform hover:bg-accent hover:text-text-inverse data-[active=true]:bg-foreground data-[active=true]:text-background transition-colors"
            style={{ visibility: "hidden" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
            {LABELS[id]}
          </button>
        ))}
      </div>

      {/* Top bar */}
      <div
        className="absolute inset-x-0 top-0 flex flex-col gap-3 pt-4 pointer-events-none"
        style={{
          paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
        }}
      >
        <div className="flex items-center justify-between gap-3 min-w-0">
          <Link
            href="/"
            className="pointer-events-auto btn-ghost px-4 py-2.5 text-sm flex-shrink-0"
            aria-label="Back to the main site"
          >
            <ArrowLeft size={14} /> <span className="hidden sm:inline">Back to site</span>
          </Link>
          <div className="pointer-events-auto flex items-center gap-3 min-w-0">
            <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
              {data.preferredName}&apos;s World
            </h1>
            <ThemeToggle />
          </div>
        </div>
        <nav
          aria-label="World sections"
          className="pointer-events-auto flex gap-1.5 overflow-x-auto scrollbar-thin pb-1 min-w-0"
        >
          {enabled.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => select(id)}
              aria-pressed={active === id}
              className={`flex-shrink-0 text-[13px] font-medium px-4 py-2 rounded-full border transition-colors cursor-pointer ${
                active === id
                  ? "bg-foreground text-background border-transparent"
                  : "pill text-foreground hover:border-accent"
              }`}
            >
              {LABELS[id]}
            </button>
          ))}
        </nav>
      </div>

      {/* Hint */}
      {active === null && !failed && (
        <p
          className="absolute bottom-4 text-xs text-text-muted pointer-events-none"
          style={{ left: "max(16px, env(safe-area-inset-left, 0px))" }}
        >
          Drag to look around · pinch or scroll to zoom · tap a building
        </p>
      )}

      {!ready && !failed && (
        <div className="absolute inset-0 grid place-items-center text-sm text-text-muted pointer-events-none">
          Building the island…
        </div>
      )}
      {failed && (
        <div className="absolute inset-x-0 bottom-20 px-6 text-center text-sm text-text-muted">
          Your browser could not start 3D graphics. The section buttons above still work.
        </div>
      )}

      {/* Content panel */}
      {active && (
        <section
          aria-live="polite"
          className="glass-solid rounded-3xl absolute overflow-y-auto p-6 max-sm:inset-x-4 max-sm:bottom-3 max-sm:max-h-[54%] sm:top-[120px] sm:bottom-4 sm:w-[390px]"
          style={{ right: "max(16px, env(safe-area-inset-right, 0px))" }}
        >
          <button
            type="button"
            onClick={() => select(null)}
            aria-label="Close panel"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full border border-border-custom text-text-muted hover:text-foreground hover:border-accent flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
          <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-accent mb-2">
            {KICKERS[active]}
          </p>
          <h2 className="text-2xl font-bold tracking-tight mb-4 pr-10 text-balance">
            {LABELS[active]}
          </h2>
          <Panel key={active} id={active} data={data} />
        </section>
      )}
    </div>
  );
}
