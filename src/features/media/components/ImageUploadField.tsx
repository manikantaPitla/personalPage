"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useCloudinaryUpload } from "../hooks/useCloudinaryUpload";
import AssetUploadMenu from "./AssetUploadMenu";
import MediaPickerModal from "./MediaPickerModal";

interface ImageUploadFieldProps {
    label: string;
    value: string;
    onChange: (url: string) => void;
    subfolder?: string;
    aspectRatio?: "square" | "video" | "auto";
    className?: string;
}

export default function ImageUploadField({ label, value, onChange, subfolder = "media", aspectRatio = "auto", className = "" }: ImageUploadFieldProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { isUploading, uploadError, uploadFile } = useCloudinaryUpload({
        accept: "image",
        subfolder,
        successTitle: "Image uploaded",
        successDescription: "Uploaded to Cloudinary CDN successfully.",
        errorTitle: "Upload failed",
        onSuccess: onChange,
    });

    const handleFileUpload = async (file: File) => {
        await uploadFile(file);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const aspectClass =
        aspectRatio === "square" ? "aspect-square max-w-[200px]" : aspectRatio === "video" ? "aspect-video max-w-[320px]" : "max-h-48 max-w-[320px]";

    return (
        <div className={`flex flex-col gap-2 ${className}`}>
            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">{label}</label>

            <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                        void handleFileUpload(e.target.files[0]);
                    }
                }}
                className="hidden"
            />

            {value ? (
                <div className="flex flex-col sm:flex-row gap-4 items-start p-3 bg-surface border border-border-custom rounded-lg">
                    <div className={`relative rounded-lg overflow-hidden bg-background border border-border-custom flex-shrink-0 ${aspectClass}`}>
                        <Image src={value} alt={label} width={320} height={180} unoptimized className="object-cover w-full h-full" />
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
                            <AssetUploadMenu
                                label="Replace"
                                isUploading={isUploading}
                                onUploadFromComputer={() => fileInputRef.current?.click()}
                                onChooseFromLibrary={() => setIsPickerOpen(true)}
                            />

                            <ConfirmDialog
                                title={`Remove ${label}?`}
                                description="This will clear the image from this item. Save changes to publish."
                                confirmLabel="Remove"
                                onConfirm={() => onChange("")}
                                trigger={
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-custom hover:border-red-500/50 hover:text-red-500 text-text-muted text-xs transition-colors cursor-pointer ml-auto"
                                        title="Remove image"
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
                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                            void handleFileUpload(e.dataTransfer.files[0]);
                        }
                    }}
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2 ${
                        isDragging ? "border-accent bg-accent/5 scale-[1.01]" : "border-border-custom bg-surface hover:border-accent/40"
                    }`}
                >
                    {isUploading ? (
                        <div className="flex flex-col items-center gap-2 py-3">
                            <Loader2 size={24} className="animate-spin text-accent" />
                            <p className="text-xs text-text-muted font-medium">
                                Uploading to Cloudinary (<span className="text-accent font-mono">portfolio-page/{subfolder}</span>)...
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center mb-0.5">
                                <UploadCloud size={20} />
                            </div>
                            <p className="text-sm font-semibold text-foreground">Drop your image here or select an option</p>
                            <p className="text-xs text-text-muted mb-2">
                                Images stored under folder <span className="font-mono text-accent">portfolio-page/{subfolder}</span>
                            </p>

                            <AssetUploadMenu
                                variant="accent"
                                align="center"
                                onUploadFromComputer={() => fileInputRef.current?.click()}
                                onChooseFromLibrary={() => setIsPickerOpen(true)}
                            />
                        </>
                    )}
                </div>
            )}

            {uploadError && <p className="text-xs text-red-500 font-medium mt-1">{uploadError}</p>}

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
