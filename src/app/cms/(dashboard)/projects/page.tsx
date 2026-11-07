"use client";

import { useState } from "react";
import Image from "next/image";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import type { ProjectItem } from "@/types/portfolio";
import { Plus, Trash2, MoveUp, MoveDown, ExternalLink, FolderKanban } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>(PORTFOLIO_DATA.projects);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleFieldChange = (idx: number, field: keyof ProjectItem, val: string) => {
    setProjects((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const addProject = () => {
    const nextNum = (projects.length + 1).toString().padStart(2, "0");
    const newProj: ProjectItem = {
      number: nextNum,
      title: "New Project",
      category: "Full Stack · React · Node.js",
      year: new Date().getFullYear().toString(),
      description: "Brief overview of what the application accomplishes and key engineering challenges solved.",
      link: "https://",
      github: "https://github.com/",
      image: "https://res.cloudinary.com/df9fyawpk/image/upload/v1778356973/manikanta-pitla/projects/vnoted.png",
      color: "from-blue-400 to-indigo-600",
    };
    setProjects([newProj, ...projects]);
    setEditingIndex(0);
  };

  const removeProject = (idx: number) => {
    setProjects(projects.filter((_, i) => i !== idx));
    if (editingIndex === idx) setEditingIndex(null);
  };

  const moveProject = (from: number, to: number) => {
    if (to < 0 || to >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    setProjects(copy);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-border-custom mb-6 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-px w-5 bg-accent flex-shrink-0" />
            <span className="font-mono text-accent text-[11px] font-semibold tracking-widest uppercase">
              Showcase Work
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Projects Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
            Curate and feature production software, client deliverables, and open-source packages.
          </p>
        </div>

        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all shadow-sm shadow-accent/15 hover:shadow-md cursor-pointer self-start sm:self-auto"
        >
          <Plus size={15} /> Add Project
        </button>
      </div>

      <div className="space-y-6">
        {projects.map((proj, idx) => {
          const isExpanded = editingIndex === idx;

          return (
            <CMSCard
              key={idx}
              title={`${proj.number} · ${proj.title}`}
              description={`${proj.category} (${proj.year})`}
              action={
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveProject(idx, idx - 1)}
                    disabled={idx === 0}
                    className="p-1.5 text-text-muted hover:text-foreground disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
                    title="Move up"
                  >
                    <MoveUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProject(idx, idx + 1)}
                    disabled={idx === projects.length - 1}
                    className="p-1.5 text-text-muted hover:text-foreground disabled:opacity-30 disabled:hover:text-text-muted transition-colors"
                    title="Move down"
                  >
                    <MoveDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingIndex(isExpanded ? null : idx)}
                    className="px-3 py-1 text-xs font-semibold rounded border border-border-custom hover:border-accent hover:text-accent transition-colors"
                  >
                    {isExpanded ? "Collapse" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className="p-1.5 text-text-muted hover:text-red-500 transition-colors ml-1"
                    title="Delete project"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              }
            >
              {isExpanded ? (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField
                      label="Project Title"
                      value={proj.title}
                      onChange={(e) => handleFieldChange(idx, "title", e.target.value)}
                    />
                    <FormField
                      label="Category / Subtitle"
                      value={proj.category}
                      onChange={(e) => handleFieldChange(idx, "category", e.target.value)}
                    />
                    <FormField
                      label="Year"
                      value={proj.year}
                      onChange={(e) => handleFieldChange(idx, "year", e.target.value)}
                    />
                  </div>

                  <FormField
                    as="textarea"
                    label="Description"
                    rows={3}
                    value={proj.description || ""}
                    onChange={(e) => handleFieldChange(idx, "description", e.target.value)}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="Live Application URL"
                      value={proj.link}
                      icon={<ExternalLink size={14} />}
                      onChange={(e) => handleFieldChange(idx, "link", e.target.value)}
                    />
                    <FormField
                      label="GitHub Repository URL"
                      value={proj.github}
                      icon={<GithubIcon size={14} />}
                      onChange={(e) => handleFieldChange(idx, "github", e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="Preview Image URL (Cloudinary / CDN)"
                      value={proj.image}
                      onChange={(e) => handleFieldChange(idx, "image", e.target.value)}
                    />
                    <FormField
                      label="Gradient Fallback Class"
                      value={proj.color}
                      placeholder="e.g. from-blue-400 to-indigo-600"
                      onChange={(e) => handleFieldChange(idx, "color", e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {proj.image && (
                    <div className="relative w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-background border border-border-custom flex-shrink-0">
                      <Image
                        src={proj.image}
                        alt={proj.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <p className="text-sm text-text-muted leading-relaxed line-clamp-2">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-4 pt-1 text-xs">
                      {proj.link && (
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-accent hover:underline font-medium"
                        >
                          <ExternalLink size={12} /> Live Preview
                        </a>
                      )}
                      {proj.github && (
                        <a
                          href={proj.github}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-text-muted hover:text-foreground font-medium"
                        >
                          <GithubIcon size={12} /> Source Code
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CMSCard>
          );
        })}
      </div>
    </div>
  );
}
