"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ExternalLink, Eye, Image as ImageIcon, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import TiptapEditor from "@/components/cms/TiptapEditor";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import AssetUploadMenu from "@/features/media/components/AssetUploadMenu";
import MediaPickerModal from "@/features/media/components/MediaPickerModal";
import { useCloudinaryUpload } from "@/features/media/hooks/useCloudinaryUpload";
import { useDirtyState } from "@/hooks/useDirtyState";
import { saveAbout } from "../../actions/portfolio.actions";
import type { UnifiedPortfolioData } from "../../types";

export default function AboutEditor({ initialData }: { initialData: UnifiedPortfolioData }) {
    const [data, setData] = useState({
        lead: initialData.about.lead,
        content: initialData.about.content,
        contentSecondary: initialData.about.contentSecondary || "",
        photoUrl: initialData.about.photoUrl || "",
    });

    const [isDragging, setIsDragging] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { isDirty, markSaved } = useDirtyState(data);

    const handleChange = (field: keyof typeof data, val: string) => {
        setData((prev) => ({ ...prev, [field]: val }));
    };

    const { isUploading, uploadFile: handleUpload } = useCloudinaryUpload({
        accept: "image",
        subfolder: "about",
        successTitle: "Photo updated",
        successDescription: "Asset uploaded to Cloudinary successfully.",
        errorTitle: "Photo upload failed",
        onSuccess: (url) => handleChange("photoUrl", url),
    });

    return (
        <CMSPageLayout
            eyebrow="About"
            title="About Section"
            description="Personal backstory, engineering philosophy, and photo."
            hasChanges={isDirty}
            onSave={async () => {
                await saveAbout(data);
                markSaved(data);
            }}
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                    <CMSCard title="Biography" description="Your background, technical journey, and engineering mindset.">
                        <div className="space-y-6">
                            <TiptapEditor
                                label="Lead Paragraph"
                                value={data.lead}
                                onChange={(html) => handleChange("lead", html)}
                                placeholder="Opening introduction highlighting your core focus..."
                                minHeight="min-h-[100px]"
                            />

                            <TiptapEditor
                                label="Main Content"
                                value={data.content}
                                onChange={(html) => handleChange("content", html)}
                                placeholder="Technical journey, key milestones, and problem-solving mindset..."
                                minHeight="min-h-[160px]"
                            />

                            <TiptapEditor
                                label="Secondary Content (Optional)"
                                value={data.contentSecondary}
                                onChange={(html) => handleChange("contentSecondary", html)}
                                placeholder="Side projects, philosophy, team leadership, or personal passions..."
                                minHeight="min-h-[100px]"
                            />
                        </div>
                    </CMSCard>
                </div>

                <div className="lg:col-span-5 lg:sticky lg:top-6">
                    <CMSCard title="Photo" description="Photo or portrait displayed beside your biography.">
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                if (e.target.files?.[0]) {
                                    handleUpload(e.target.files[0]);
                                }
                            }}
                        />

                        <div className="space-y-4">
                            {data.photoUrl ? (
                                <div className="space-y-4">
                                    <div
                                        onClick={() => setIsPreviewOpen(true)}
                                        className="group relative w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-border-custom bg-background/50 flex items-center justify-center p-4 cursor-pointer hover:border-accent/40 transition-all duration-200"
                                        title="Click to preview photo in full size"
                                    >
                                        <div aria-hidden className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-30 bg-accent-radial" />

                                        <Image
                                            src={data.photoUrl}
                                            alt="About Photo"
                                            fill
                                            sizes="(max-width: 1024px) 100vw, 420px"
                                            className="object-contain p-4 drop-shadow-xl transition-transform duration-300 group-hover:scale-105"
                                            unoptimized
                                        />

                                        <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-2 text-white">
                                            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                                                <Eye size={20} className="drop-shadow-sm" />
                                            </div>
                                            <span className="text-xs font-semibold tracking-wide drop-shadow-md">Preview Full Size</span>
                                        </div>
                                    </div>

                                    <div className="p-3 bg-foreground/[0.02] border border-border-custom/80 rounded-lg flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-foreground truncate">About Photo</p>
                                            <p className="text-[11px] text-text-muted truncate">
                                                {data.photoUrl.startsWith("http") ? "Hosted on Cloudinary CDN" : "Static asset"}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <AssetUploadMenu
                                                label="Replace"
                                                isUploading={isUploading}
                                                onUploadFromComputer={() => fileInputRef.current?.click()}
                                                onChooseFromLibrary={() => setIsPickerOpen(true)}
                                            />

                                            <ConfirmDialog
                                                title="Remove About Photo?"
                                                description="This will remove the photo from your About section. Save changes to publish."
                                                confirmLabel="Remove"
                                                onConfirm={() => handleChange("photoUrl", "")}
                                                trigger={
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-custom hover:border-red-500/50 hover:text-red-500 text-text-muted text-xs transition-colors cursor-pointer"
                                                        title="Remove photo"
                                                    >
                                                        <X size={13} /> Remove
                                                    </button>
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        if (e.dataTransfer.files?.[0]) {
                                            handleUpload(e.dataTransfer.files[0]);
                                        }
                                    }}
                                    className={`border-2 border-dashed rounded-xl p-8 min-h-[280px] text-center transition-all duration-200 flex flex-col items-center justify-center gap-3 ${
                                        isDragging ? "border-accent bg-accent/5 scale-[1.01]" : "border-border-custom bg-surface hover:border-accent/40"
                                    }`}
                                >
                                    {isUploading ? (
                                        <div className="flex flex-col items-center gap-2 py-4">
                                            <Loader2 size={28} className="animate-spin text-accent" />
                                            <p className="text-xs text-text-muted font-medium">Uploading photo to Cloudinary CDN...</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                                                <ImageIcon size={22} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">Drop your photo here or choose an option</p>
                                                <p className="text-xs text-text-muted mt-1">
                                                    PNG, WEBP, or JPG stored under <span className="font-mono text-accent">portfolio-page/about</span>
                                                </p>
                                            </div>

                                            <div className="mt-2">
                                                <AssetUploadMenu
                                                    variant="accent"
                                                    align="center"
                                                    onUploadFromComputer={() => fileInputRef.current?.click()}
                                                    onChooseFromLibrary={() => setIsPickerOpen(true)}
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </CMSCard>
                </div>
            </div>

            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                <DialogContent className="sm:max-w-md p-6" aria-describedby={undefined}>
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold">Photo Preview</DialogTitle>
                    </DialogHeader>

                    {data.photoUrl && (
                        <div className="relative w-full aspect-square max-w-[320px] mx-auto rounded-2xl overflow-hidden border border-border-custom bg-background my-2 p-3 flex items-center justify-center">
                            <Image
                                src={data.photoUrl}
                                alt="About Photo"
                                fill
                                sizes="(max-width: 640px) 100vw, 320px"
                                className="object-contain p-2"
                                unoptimized
                            />
                        </div>
                    )}

                    <DialogFooter className="sm:justify-between items-center gap-2 pt-2 border-t border-border-custom">
                        {data.photoUrl ? (
                            <a
                                href={data.photoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline font-medium"
                            >
                                <ExternalLink size={13} /> Open full resolution
                            </a>
                        ) : (
                            <span />
                        )}
                        <button
                            type="button"
                            onClick={() => setIsPreviewOpen(false)}
                            className="px-3.5 py-1.5 rounded-md border border-border-custom hover:bg-surface text-text-muted hover:text-foreground text-xs font-medium transition-colors cursor-pointer"
                        >
                            Close
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <MediaPickerModal
                isOpen={isPickerOpen}
                onClose={() => setIsPickerOpen(false)}
                onSelect={(url) => {
                    handleChange("photoUrl", url);
                    toast.success("Photo selected from Media Library!");
                }}
                accept="image"
                defaultFolder="about"
                title="Choose About Photo from Media Library"
            />
        </CMSPageLayout>
    );
}
