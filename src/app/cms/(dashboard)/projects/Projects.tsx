"use client";

import { useState } from "react";
import Image from "next/image";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import ImageUpload from "@/components/cms/ImageUpload";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RichText from "@/components/ui/RichText";
import type { ProjectItem } from "@/types/portfolio";
import {
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  ExternalLink,
  MoreVertical,
  Copy,
  Edit2,
  ChevronUp,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/DropdownMenu";
import { toast } from "sonner";
import { saveProjectsList } from "../actions";

export default function Projects({ initialProjects }: { initialProjects: ProjectItem[] }) {
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const handleSave = async () => {
    await saveProjectsList(projects);
  };

  const handleFieldChange = (idx: number, field: keyof ProjectItem, val: string | boolean) => {
    setProjects((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const addProject = () => {
    const nextNum = (projects.length + 1).toString().padStart(2, "0");
    const newProj: ProjectItem = {
      displayNumber: nextNum,
      title: "New Project",
      category: "Full Stack · React · Node.js",
      year: new Date().getFullYear().toString(),
      description:
        "Brief overview of what the application accomplishes and key engineering challenges solved.",
      liveUrl: "https://",
      githubUrl: "https://github.com/",
      imageUrl: "",
      isHidden: false,
    };
    setProjects([newProj, ...projects]);
    setEditingIndex(0);
    toast.success("New project card added");
  };

  const removeProject = (idx: number) => {
    const title = projects[idx]?.title;
    setProjects(projects.filter((_, i) => i !== idx));
    if (editingIndex === idx) setEditingIndex(null);
    toast.info(`Removed "${title}". Click Save Changes to publish.`);
  };

  const duplicateProject = (idx: number) => {
    const proj = projects[idx];
    const copy: ProjectItem = {
      ...proj,
      displayNumber: (projects.length + 1).toString().padStart(2, "0"),
      title: `${proj.title} (Copy)`,
    };
    const updated = [...projects];
    updated.splice(idx + 1, 0, copy);
    setProjects(updated);
    toast.success(`Duplicated "${proj.title}"`);
  };

  const moveProject = (from: number, to: number) => {
    if (to < 0 || to >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    setProjects(copy);
  };

  return (
    <CMSPageLayout
      eyebrow="Showcase Work"
      title="Projects Portfolio"
      description="Curate and feature production software, client deliverables, and open-source packages."
      onAction={handleSave}
      actions={
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 border border-border-custom bg-surface hover:bg-surface/80 text-foreground font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg transition-all cursor-pointer"
        >
          <Plus size={15} /> Add Project
        </button>
      }
    >
      <div className="space-y-6">
        {projects.map((proj, idx) => {
          const isExpanded = editingIndex === idx;
          const isHidden = proj.isHidden === true;

          return (
            <CMSCard
              key={idx}
              title={`${proj.displayNumber} · ${proj.title}`}
              description={`${proj.category} (${proj.year})`}
              action={
                <div className="flex items-center gap-1.5">
                  <div
                    className="flex items-center gap-1.5 px-1"
                    title={!isHidden ? "Visible on public site" : "Hidden from public site"}
                  >
                    <span className="text-xs text-text-muted hidden sm:inline">
                      {!isHidden ? "Visible" : "Hidden"}
                    </span>
                    <ToggleSwitch
                      size="sm"
                      checked={!isHidden}
                      onChange={(val) => handleFieldChange(idx, "isHidden", !val)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingIndex(isExpanded ? null : idx)}
                    className="px-3 py-1 text-xs font-semibold rounded border border-border-custom hover:border-accent hover:text-accent transition-colors cursor-pointer"
                  >
                    {isExpanded ? "Collapse" : "Edit"}
                  </button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="p-1.5 text-text-muted hover:text-foreground rounded transition-colors cursor-pointer"
                        title="More options"
                      >
                        <MoreVertical size={16} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => setEditingIndex(isExpanded ? null : idx)}>
                        {isExpanded ? <ChevronUp size={14} /> : <Edit2 size={14} />}
                        <span>{isExpanded ? "Collapse" : "Edit Details"}</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => moveProject(idx, idx - 1)}
                        disabled={idx === 0}
                      >
                        <MoveUp size={14} />
                        <span>Move Up</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => moveProject(idx, idx + 1)}
                        disabled={idx === projects.length - 1}
                      >
                        <MoveDown size={14} />
                        <span>Move Down</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => duplicateProject(idx)}>
                        <Copy size={14} />
                        <span>Duplicate</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeleteIndex(idx)}
                        className="text-red-500 focus:bg-red-500/10 focus:text-red-500"
                      >
                        <Trash2 size={14} />
                        <span>Delete Project</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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

                  <TiptapEditor
                    label="Description"
                    value={proj.description || ""}
                    onChange={(html) => handleFieldChange(idx, "description", html)}
                    placeholder="Describe project architecture, features, and tech highlights..."
                    minHeight="min-h-[100px]"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="Live Application URL"
                      value={proj.liveUrl}
                      icon={<ExternalLink size={14} />}
                      onChange={(e) => handleFieldChange(idx, "liveUrl", e.target.value)}
                    />
                    <FormField
                      label="GitHub Repository URL"
                      value={proj.githubUrl}
                      icon={<GithubIcon size={14} />}
                      onChange={(e) => handleFieldChange(idx, "githubUrl", e.target.value)}
                    />
                  </div>

                  <div className="pt-2">
                    <ImageUpload
                      label="Project Preview Image"
                      value={proj.imageUrl}
                      onChange={(url) => handleFieldChange(idx, "imageUrl", url)}
                      subfolder="projects"
                      aspectRatio="video"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  {proj.imageUrl && (
                    <div
                      className={`relative w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-background border border-border-custom flex-shrink-0 ${isHidden ? "opacity-40" : ""}`}
                    >
                      <Image
                        src={proj.imageUrl}
                        alt={proj.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    {isHidden && (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-medium text-text-muted/70 bg-surface border border-border-custom rounded-md px-2 py-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80" /> Hidden from
                        public site
                      </span>
                    )}
                    <div className="text-sm text-text-muted leading-relaxed line-clamp-2">
                      <RichText content={proj.description || ""} />
                    </div>
                    <div className="flex flex-wrap gap-4 pt-1 text-xs">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-accent hover:underline font-medium"
                        >
                          <ExternalLink size={12} /> Live Preview
                        </a>
                      )}
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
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

      <ConfirmDialog
        isOpen={deleteIndex !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteIndex(null);
        }}
        title={
          deleteIndex !== null ? `Delete "${projects[deleteIndex]?.title}"?` : "Delete project?"
        }
        description="This will remove this project card. Remember to click Save Changes to sync with the database."
        onConfirm={() => {
          if (deleteIndex !== null) {
            removeProject(deleteIndex);
            setDeleteIndex(null);
          }
        }}
      />
    </CMSPageLayout>
  );
}
