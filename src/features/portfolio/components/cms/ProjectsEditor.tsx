"use client";

import Image from "next/image";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import ImageUploadField from "@/features/media/components/ImageUploadField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import RichText from "@/components/ui/RichText";
import { Button } from "@/components/ui/Button";
import type { ProjectItem } from "../../types";
import { Plus, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import CollectionItemActions from "@/components/cms/CollectionItemActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useEditableList } from "@/hooks/useEditableList";
import { toast } from "sonner";
import { saveProjectsList } from "../../actions/portfolio.actions";

export default function Projects({ initialProjects }: { initialProjects: ProjectItem[] }) {
    const {
        items: projects,
        editingIndex,
        setEditingIndex,
        deleteIndex,
        setDeleteIndex,
        updateField: handleFieldChange,
        addItem,
        removeItem,
        duplicateItem,
        moveItem,
        isDirty,
        markSaved,
    } = useEditableList<ProjectItem>(initialProjects);

    const handleSave = async () => {
        await saveProjectsList(projects);
        markSaved(projects);
    };

    const handleAddProject = () => {
        const nextNum = (projects.length + 1).toString().padStart(2, "0");
        addItem({
            displayNumber: nextNum,
            title: "New Project",
            category: "Full Stack · React · Node.js",
            year: new Date().getFullYear().toString(),
            description: "Brief overview of what the application accomplishes and key engineering challenges solved.",
            liveUrl: "https://",
            githubUrl: "https://github.com/",
            imageUrl: "",
            isHidden: false,
        });
        toast.success("New project card added");
    };

    const handleRemoveProject = (idx: number) => {
        const title = projects[idx]?.title;
        removeItem(idx);
        toast.info(`Removed "${title}". Click Save Changes to publish.`);
    };

    const handleDuplicateProject = (idx: number) => {
        const title = projects[idx]?.title;
        duplicateItem(idx, (proj, currentLength) => ({
            ...proj,
            displayNumber: (currentLength + 1).toString().padStart(2, "0"),
            title: `${proj.title} (Copy)`,
        }));
        toast.success(`Duplicated "${title}"`);
    };

    return (
        <CMSPageLayout
            eyebrow="Projects"
            title="Projects Portfolio"
            description="Featured work, apps, and open-source projects."
            hasChanges={isDirty}
            onSave={handleSave}
            extraActions={
                <Button variant="secondary" size="lg" onClick={handleAddProject}>
                    <Plus size={15} /> Add Project
                </Button>
            }
        >
            <div className="space-y-6">
                {projects.map((proj, idx) => {
                    const isExpanded = editingIndex === idx;
                    const isHidden = proj.isHidden === true;

                    return (
                        <CMSCard
                            key={idx}
                            title={
                                <span className="inline-flex items-center gap-2 flex-wrap">
                                    <span className="font-mono text-xs text-accent font-semibold">{proj.displayNumber}</span>
                                    <span>{proj.title}</span>
                                </span>
                            }
                            description={`${proj.category} (${proj.year})`}
                            action={
                                <CollectionItemActions
                                    isExpanded={isExpanded}
                                    onToggleExpand={() => setEditingIndex(isExpanded ? null : idx)}
                                    isHidden={isHidden}
                                    onToggleHidden={(val) => handleFieldChange(idx, "isHidden", !val)}
                                    canMoveUp={idx > 0}
                                    canMoveDown={idx < projects.length - 1}
                                    onMoveUp={() => moveItem(idx, idx - 1)}
                                    onMoveDown={() => moveItem(idx, idx + 1)}
                                    onDuplicate={() => handleDuplicateProject(idx)}
                                    onDelete={() => setDeleteIndex(idx)}
                                    deleteLabel="Delete Project"
                                />
                            }
                        >
                            {isExpanded ? (
                                <div className="space-y-4 pt-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <FormField label="Project Title" value={proj.title} onChange={(e) => handleFieldChange(idx, "title", e.target.value)} />
                                        <FormField
                                            label="Category / Subtitle"
                                            value={proj.category}
                                            onChange={(e) => handleFieldChange(idx, "category", e.target.value)}
                                        />
                                        <FormField label="Year" value={proj.year} onChange={(e) => handleFieldChange(idx, "year", e.target.value)} />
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
                                        <ImageUploadField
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
                                            <Image src={proj.imageUrl} alt={proj.title} fill unoptimized className="object-cover" />
                                        </div>
                                    )}
                                    <div className="flex-1 space-y-2">
                                        {isHidden && (
                                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-medium text-text-muted/70 bg-surface border border-border-custom rounded-md px-2 py-0.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80" /> Hidden from public site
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
                title={deleteIndex !== null ? `Delete "${projects[deleteIndex]?.title}"?` : "Delete project?"}
                description="This will remove this project card. Remember to click Save Changes to sync with the database."
                onConfirm={() => {
                    if (deleteIndex !== null) {
                        handleRemoveProject(deleteIndex);
                        setDeleteIndex(null);
                    }
                }}
            />
        </CMSPageLayout>
    );
}
