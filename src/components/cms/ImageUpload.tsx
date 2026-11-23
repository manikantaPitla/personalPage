"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { UploadCloud, Loader2, X, Check, FolderOpen, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import MediaPickerModal from "@/components/cms/MediaPickerModal";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/DropdownMenu";

interface ImageUploadProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  subfolder?: string;
  aspectRatio?: "square" | "video" | "auto";
  className?: string;
}

export default function ImageUpload({
  label,
  value,
  onChange,
  subfolder = "media",
  aspectRatio = "auto",
  className = "",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      const msg = "Please select a valid image file (PNG, JPG, WEBP, SVG, etc).";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      const msg = "Image file size exceeds 10MB limit.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const msg = "Your device is offline. Please check your internet connection.";
      setUploadError(msg);
      toast.error("No internet connection", { description: msg });
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("filename", file.name);
      formData.append("subfolder", subfolder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(60000),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Upload failed with HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data.url) {
        onChange(data.url);
        toast.success("Image uploaded", {
          description: "Uploaded to Cloudinary CDN successfully.",
        });
      } else {
        throw new Error("No image URL returned from upload server.");
      }
    } catch (err: unknown) {
      const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
      const isTimeout = err instanceof DOMException && err.name === "TimeoutError";
      const msg = err instanceof Error ? err.message : "Upload failed.";

      if (isOffline) {
        setUploadError("No internet connection detected.");
        toast.error("Upload failed: No internet", {
          description: "Please check your network and try again.",
        });
      } else if (isTimeout || msg.toLowerCase().includes("timeout")) {
        setUploadError("Connection timed out. Slow or unstable connection.");
        toast.error("Upload timed out", {
          description: "Upload took longer than 60s. Please check your network connection.",
        });
      } else {
        setUploadError(msg);
        toast.error("Upload failed", {
          description: msg,
        });
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const aspectClass =
    aspectRatio === "square"
      ? "aspect-square max-w-[200px]"
      : aspectRatio === "video"
        ? "aspect-video max-w-[320px]"
        : "max-h-48 max-w-[320px]";

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {/* Field Label Header */}
      <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
        {label}
      </label>

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      {/* Main Upload Box / Preview Area */}
      {value ? (
        <div className="flex flex-col sm:flex-row gap-4 items-start p-3 bg-surface border border-border-custom rounded-lg">
          <div
            className={`relative rounded-lg overflow-hidden bg-background border border-border-custom flex-shrink-0 ${aspectClass}`}
          >
            <Image
              src={value}
              alt={label}
              width={320}
              height={180}
              unoptimized
              className="object-cover w-full h-full"
            />
          </div>

          <div className="flex-1 space-y-2 min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-mono">
                <Check size={11} /> Cloudinary Ready
              </span>
            </div>

            <p className="text-xs font-mono text-text-muted truncate" title={value}>
              {value}
            </p>

            <div className="flex items-center gap-2 pt-1">
              {/* Dropdown Menu for Upload: exactly 2 options */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    disabled={isUploading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-foreground transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isUploading ? (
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
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer"
                  >
                    <UploadCloud size={14} className="text-accent mr-2" />
                    <span>Upload from Computer</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setIsPickerOpen(true)}
                    className="cursor-pointer"
                  >
                    <FolderOpen size={14} className="text-accent mr-2" />
                    <span>Choose from Library</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-custom hover:border-red-500/50 hover:text-red-500 text-text-muted text-xs transition-colors cursor-pointer ml-auto"
                title="Remove image"
              >
                <X size={13} /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State Dropzone with Single Dropdown Action (2 options) */
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2 ${
            isDragging
              ? "border-accent bg-accent/5 scale-[1.01]"
              : "border-border-custom bg-surface hover:border-accent/40"
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 py-3">
              <Loader2 size={24} className="animate-spin text-accent" />
              <p className="text-xs text-text-muted font-medium">
                Uploading to Cloudinary (
                <span className="text-accent font-mono">portfolio-page/{subfolder}</span>)...
              </p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center mb-0.5">
                <UploadCloud size={20} />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Drop your image here or select an option
              </p>
              <p className="text-xs text-text-muted mb-2">
                Images stored under folder{" "}
                <span className="font-mono text-accent">portfolio-page/{subfolder}</span>
              </p>

              {/* Clean Dropdown Button: exactly 2 options */}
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
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer"
                  >
                    <UploadCloud size={14} className="text-accent mr-2" />
                    <span>Upload from Computer</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setIsPickerOpen(true)}
                    className="cursor-pointer"
                  >
                    <FolderOpen size={14} className="text-accent mr-2" />
                    <span>Choose from Library</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      )}

      {/* Error Message */}
      {uploadError && <p className="text-xs text-red-500 font-medium mt-1">{uploadError}</p>}

      {/* Reusable Media Picker Modal */}
      <MediaPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => {
          onChange(url);
          toast.success("Asset selected from Media Library!");
        }}
        accept="image"
        defaultFolder={subfolder}
        title={`Choose ${label} from Media Library`}
      />
    </div>
  );
}
