"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import {
  FileText,
  UploadCloud,
  ExternalLink,
  Loader2,
  X,
  User,
  Eye,
  FolderOpen,
  ChevronDown,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import MediaPickerModal from "@/components/cms/MediaPickerModal";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/DropdownMenu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";
import { toast } from "sonner";
import { saveProfile } from "../actions";

export default function Profile({ initialData }: { initialData: UnifiedPortfolioData }) {
  const [data, setData] = useState({
    name: initialData.name,
    preferredName: initialData.preferredName,
    role: initialData.role,
    email: initialData.email,
    location: initialData.location,
    workStatus: initialData.workStatus,
    githubUsername: initialData.githubUsername,
    logoText: initialData.logoText || "",
    resumeUrl: initialData.resumeUrl,
    avatarUrl: initialData.avatarUrl,
  });

  // Resume Upload State
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isDraggingResume, setIsDraggingResume] = useState(false);
  const [isResumePickerOpen, setIsResumePickerOpen] = useState(false);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  // Avatar Upload State
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isDraggingAvatar, setIsDraggingAvatar] = useState(false);
  const [isAvatarPreviewOpen, setIsAvatarPreviewOpen] = useState(false);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: string, val: string) => {
    setData((prev) => ({ ...prev, [field]: val }));
  };

  const handleResumeUpload = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      toast.error("Please select a valid PDF document.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Resume file size exceeds 10MB limit.");
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("No internet connection", {
        description: "Your device is currently offline. Please reconnect and try again.",
      });
      return;
    }

    setIsUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("filename", file.name);
      formData.append("subfolder", "resume");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(60000),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Upload failed with status ${res.status}`);
      }

      const resData = await res.json();
      if (resData.url) {
        handleChange("resumeUrl", resData.url);
        toast.success("Resume updated", {
          description: "PDF uploaded to Cloudinary successfully.",
        });
      }
    } catch (e: unknown) {
      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isTimeout = e instanceof DOMException && e.name === "TimeoutError";
      const errMsg = e instanceof Error ? e.message : "Upload failed.";

      if (isOffline) {
        toast.error("Upload failed: No internet connection", {
          description: "Your device went offline. Please check your network and retry.",
        });
      } else if (isTimeout || errMsg.toLowerCase().includes("timeout")) {
        toast.error("Upload timed out", {
          description:
            "The upload took too long or connection was interrupted. Please check your internet connection.",
        });
      } else {
        toast.error("Resume upload failed", {
          description: errMsg,
        });
      }
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image file size exceeds 10MB limit.");
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      toast.error("No internet connection", {
        description: "Your device is currently offline. Please reconnect and try again.",
      });
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("filename", file.name);
      formData.append("subfolder", "avatar");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(60000),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Upload failed with status ${res.status}`);
      }

      const resData = await res.json();
      if (resData.url) {
        handleChange("avatarUrl", resData.url);
        toast.success("Avatar updated", {
          description: "Photo uploaded to Cloudinary successfully.",
        });
      }
    } catch (e: unknown) {
      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isTimeout = e instanceof DOMException && e.name === "TimeoutError";
      const errMsg = e instanceof Error ? e.message : "Upload failed.";

      if (isOffline) {
        toast.error("Upload failed: No internet connection", {
          description: "Your device went offline. Please check your network and retry.",
        });
      } else if (isTimeout || errMsg.toLowerCase().includes("timeout")) {
        toast.error("Upload timed out", {
          description:
            "The upload took too long or connection was interrupted. Please check your internet connection.",
        });
      } else {
        toast.error("Avatar upload failed", {
          description: errMsg,
        });
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    await saveProfile(data);
  };

  // Extract a readable file name from the resume URL
  const resumeFileName = data.resumeUrl
    ? decodeURIComponent(data.resumeUrl.split("/").pop() || "Resume.pdf")
    : "";

  return (
    <CMSPageLayout
      eyebrow="Profile"
      title="Personal Profile"
      description="Manage your personal details, credentials, resume, and avatar."
      onAction={handleSave}
    >
      {/* ── 1. Personal Details ── */}
      <CMSCard
        title="Personal Details"
        description="Basic information displayed across your portfolio."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField
            label="Full Name"
            value={data.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />
          <FormField
            label="Display Name"
            value={data.preferredName}
            onChange={(e) => handleChange("preferredName", e.target.value)}
          />
          <FormField
            label="Role / Title"
            value={data.role}
            onChange={(e) => handleChange("role", e.target.value)}
          />
          <FormField
            label="Location"
            value={data.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
          <FormField
            label="Email"
            type="email"
            value={data.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />
          <FormField
            label="Work Status"
            value={data.workStatus}
            onChange={(e) => handleChange("workStatus", e.target.value)}
          />
          <FormField
            label="GitHub Username"
            value={data.githubUsername}
            icon={<GithubIcon size={14} />}
            onChange={(e) => handleChange("githubUsername", e.target.value)}
          />
          <FormField
            label="Logo Text / Monogram"
            value={data.logoText || ""}
            placeholder="e.g. MP (Defaults to name initials if empty)"
            onChange={(e) => handleChange("logoText", e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── 2. Media Assets (Side-by-side Resume & Avatar) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Resume Card ── */}
        <CMSCard
          title="Resume"
          description="PDF asset downloaded by recruiters and visitors."
          action={
            data.resumeUrl ? (
              <a
                href={data.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-text-muted hover:text-foreground inline-flex items-center gap-1 font-medium"
              >
                <ExternalLink size={12} /> Preview
              </a>
            ) : null
          }
        >
          <input
            type="file"
            ref={resumeInputRef}
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleResumeUpload(e.target.files[0]);
              }
            }}
          />

          <div className="space-y-4">
            {data.resumeUrl ? (
              <div className="p-4 bg-surface border border-border-custom/80 rounded-xl space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 flex flex-col items-center justify-center flex-shrink-0">
                    <FileText size={18} />
                    <span className="text-[8px] font-mono font-bold leading-none mt-0.5">PDF</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {resumeFileName}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5 truncate">
                      {data.resumeUrl.startsWith("http")
                        ? "Hosted on Cloudinary CDN"
                        : "Static path asset"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-border-custom">
                  {/* Dropdown Menu for Resume Action: exactly 2 options */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        disabled={isUploadingResume}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-foreground transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        {isUploadingResume ? (
                          <>
                            <Loader2 size={13} className="animate-spin text-accent" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud size={13} className="text-accent" />
                            <span>Upload</span>
                            <ChevronDown size={12} className="text-text-muted ml-0.5" />
                          </>
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                      <DropdownMenuItem
                        onClick={() => resumeInputRef.current?.click()}
                        className="cursor-pointer"
                      >
                        <UploadCloud size={14} className="text-accent mr-2" />
                        <span>Upload from Computer</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setIsResumePickerOpen(true)}
                        className="cursor-pointer"
                      >
                        <FolderOpen size={14} className="text-accent mr-2" />
                        <span>Choose from Library</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <button
                    type="button"
                    onClick={() => handleChange("resumeUrl", "")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-custom hover:border-red-500/50 hover:text-red-500 text-text-muted text-xs transition-colors cursor-pointer ml-auto"
                    title="Remove resume"
                  >
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingResume(true);
                }}
                onDragLeave={() => setIsDraggingResume(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingResume(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleResumeUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2.5 ${
                  isDraggingResume
                    ? "border-accent bg-accent/5 scale-[1.01]"
                    : "border-border-custom bg-surface hover:border-accent/40"
                }`}
              >
                {isUploadingResume ? (
                  <div className="flex flex-col items-center gap-2 py-3">
                    <Loader2 size={24} className="animate-spin text-accent" />
                    <p className="text-xs text-text-muted font-medium">
                      Uploading PDF to Cloudinary CDN...
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="w-11 h-11 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                      <FileText size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Drop your Resume PDF here or choose an option
                      </p>
                      <p className="text-xs text-text-muted mt-0.5">
                        PDF documents automatically stored under folder{" "}
                        <span className="font-mono text-accent">portfolio-page/resume</span>
                      </p>
                    </div>

                    {/* Clean Dropdown Button: exactly 2 options */}
                    <div className="mt-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse hover:bg-accent-hover text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                          >
                            <UploadCloud size={14} />
                            <span>Upload</span>
                            <ChevronDown size={13} />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="center" className="w-48">
                          <DropdownMenuItem
                            onClick={() => resumeInputRef.current?.click()}
                            className="cursor-pointer"
                          >
                            <UploadCloud size={14} className="text-accent mr-2" />
                            <span>Upload from Computer</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setIsResumePickerOpen(true)}
                            className="cursor-pointer"
                          >
                            <FolderOpen size={14} className="text-accent mr-2" />
                            <span>Choose from Library</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </CMSCard>

        {/* ── Avatar Card ── */}
        <CMSCard title="Avatar" description="Photo displayed in the hero frame and navigation.">
          <input
            type="file"
            ref={avatarInputRef}
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleAvatarUpload(e.target.files[0]);
              }
            }}
          />

          <div className="space-y-4">
            {data.avatarUrl ? (
              <div className="p-4 bg-surface border border-border-custom/80 rounded-xl space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => setIsAvatarPreviewOpen(true)}
                    className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-accent/40 bg-surface shadow-xs flex-shrink-0 group cursor-pointer"
                    title="Click to preview avatar"
                  >
                    <Image
                      src={data.avatarUrl}
                      alt={data.name}
                      fill
                      sizes="64px"
                      className="object-cover transition-transform duration-200 group-hover:scale-105"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-white">
                      <Eye size={18} className="drop-shadow-sm" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {data.preferredName || data.name}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5 truncate">
                      {data.avatarUrl.startsWith("http")
                        ? "Hosted on Cloudinary CDN"
                        : "Static path asset"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-border-custom">
                  {/* Dropdown Menu for Avatar Action: exactly 2 options */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        disabled={isUploadingAvatar}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-foreground transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        {isUploadingAvatar ? (
                          <>
                            <Loader2 size={13} className="animate-spin text-accent" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud size={13} className="text-accent" />
                            <span>Upload</span>
                            <ChevronDown size={12} className="text-text-muted ml-0.5" />
                          </>
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                      <DropdownMenuItem
                        onClick={() => avatarInputRef.current?.click()}
                        className="cursor-pointer"
                      >
                        <UploadCloud size={14} className="text-accent mr-2" />
                        <span>Upload from Computer</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setIsAvatarPickerOpen(true)}
                        className="cursor-pointer"
                      >
                        <FolderOpen size={14} className="text-accent mr-2" />
                        <span>Choose from Library</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <button
                    type="button"
                    onClick={() => handleChange("avatarUrl", "")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-custom hover:border-red-500/50 hover:text-red-500 text-text-muted text-xs transition-colors cursor-pointer ml-auto"
                    title="Remove avatar"
                  >
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingAvatar(true);
                }}
                onDragLeave={() => setIsDraggingAvatar(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingAvatar(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleAvatarUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2.5 ${
                  isDraggingAvatar
                    ? "border-accent bg-accent/5 scale-[1.01]"
                    : "border-border-custom bg-surface hover:border-accent/40"
                }`}
              >
                {isUploadingAvatar ? (
                  <div className="flex flex-col items-center gap-2 py-3">
                    <Loader2 size={24} className="animate-spin text-accent" />
                    <p className="text-xs text-text-muted font-medium">
                      Uploading photo to Cloudinary CDN...
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="w-11 h-11 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Drop your avatar photo here or choose an option
                      </p>
                      <p className="text-xs text-text-muted mt-0.5">
                        JPG, PNG, or WEBP (square 1:1 recommended)
                      </p>
                    </div>

                    {/* Clean Dropdown Button: exactly 2 options */}
                    <div className="mt-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse hover:bg-accent-hover text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                          >
                            <UploadCloud size={14} />
                            <span>Upload</span>
                            <ChevronDown size={13} />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="center" className="w-48">
                          <DropdownMenuItem
                            onClick={() => avatarInputRef.current?.click()}
                            className="cursor-pointer"
                          >
                            <UploadCloud size={14} className="text-accent mr-2" />
                            <span>Upload from Computer</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setIsAvatarPickerOpen(true)}
                            className="cursor-pointer"
                          >
                            <FolderOpen size={14} className="text-accent mr-2" />
                            <span>Choose from Library</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </CMSCard>
      </div>

      {/* ── Avatar Full Preview Dialog ── */}
      <Dialog open={isAvatarPreviewOpen} onOpenChange={setIsAvatarPreviewOpen}>
        <DialogContent className="sm:max-w-md p-6" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Avatar Preview</DialogTitle>
          </DialogHeader>

          {data.avatarUrl && (
            <div className="relative w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-border-custom bg-background my-2">
              <Image
                src={data.avatarUrl}
                alt={data.name}
                fill
                sizes="(max-width: 640px) 100vw, 280px"
                className="object-cover"
                unoptimized
              />
            </div>
          )}

          <DialogFooter className="sm:justify-between items-center gap-2 pt-2 border-t border-border-custom">
            {data.avatarUrl ? (
              <a
                href={data.avatarUrl}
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
              onClick={() => setIsAvatarPreviewOpen(false)}
              className="px-3.5 py-1.5 rounded-md border border-border-custom hover:bg-surface text-text-muted hover:text-foreground text-xs font-medium transition-colors cursor-pointer"
            >
              Close
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Resume Media Picker Modal ── */}
      <MediaPickerModal
        isOpen={isResumePickerOpen}
        onClose={() => setIsResumePickerOpen(false)}
        onSelect={(url) => {
          handleChange("resumeUrl", url);
          toast.success("Resume selected from Media Library!");
        }}
        accept="pdf"
        defaultFolder="resume"
        title="Choose Resume PDF from Media Library"
      />

      {/* ── Avatar Media Picker Modal ── */}
      <MediaPickerModal
        isOpen={isAvatarPickerOpen}
        onClose={() => setIsAvatarPickerOpen(false)}
        onSelect={(url) => {
          handleChange("avatarUrl", url);
          toast.success("Avatar selected from Media Library!");
        }}
        accept="image"
        defaultFolder="about"
        title="Choose Avatar Photo from Media Library"
      />
    </CMSPageLayout>
  );
}
