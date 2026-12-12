"use client";

import { useState } from "react";
import { Upload, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { formatBytes, sanitizeFilename } from "../utils/media-formatters";

interface UploadAssetDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    folders: string[];
    defaultFolder: string;
    onUploaded: () => void;
}

export default function UploadAssetDialog({ open, onOpenChange, folders, defaultFolder, onUploaded }: UploadAssetDialogProps) {
    const [uploadFolder, setUploadFolder] = useState(defaultFolder);
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [customFilename, setCustomFilename] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            setUploadFolder(defaultFolder);
        } else {
            setUploadFile(null);
            setCustomFilename("");
        }
        onOpenChange(nextOpen);
    };

    const handleFileSelect = (file: File | null) => {
        setUploadFile(file);
        if (file) {
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            setCustomFilename(sanitizeFilename(baseName));
        } else {
            setCustomFilename("");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadFile) {
            toast.error("Please select a file to upload.");
            return;
        }

        const baseName = uploadFile.name.replace(/\.[^/.]+$/, "");
        const finalName = sanitizeFilename(customFilename) || sanitizeFilename(baseName);
        if (!finalName) {
            toast.error("Please provide a valid file name.");
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", uploadFile);
            formData.append("subfolder", uploadFolder);
            formData.append("filename", finalName);

            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Upload failed.");
            }

            toast.success("File uploaded to Cloudinary successfully!");
            handleOpenChange(false);
            onUploaded();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Upload failed.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-md bg-surface border-border-custom p-6">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-base font-semibold">Upload New Asset</DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">Upload images or PDF documents to Cloudinary storage.</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">Target Folder</label>
                        <select
                            value={uploadFolder}
                            onChange={(e) => setUploadFolder(e.target.value)}
                            className="w-full bg-surface border border-border-custom rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-accent cursor-pointer capitalize"
                        >
                            {folders
                                .filter((f) => f !== "all")
                                .map((f) => (
                                    <option key={f} value={f}>
                                        {f}
                                    </option>
                                ))}
                            <option value="general">general</option>
                        </select>
                    </div>

                    <div>
                        <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">
                            File (Image or PDF)
                        </label>
                        <div className="relative border-2 border-dashed border-border-custom hover:border-accent rounded-xl p-5 text-center bg-surface-elevated/40 transition-colors cursor-pointer">
                            <input
                                type="file"
                                accept="image/*,application/pdf"
                                onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <UploadCloud size={24} className="text-text-muted mx-auto mb-1.5" />
                            <span className="text-xs font-semibold text-foreground block mb-0.5">
                                {uploadFile ? uploadFile.name : "Choose a file or drag & drop"}
                            </span>
                            <span className="text-[11px] text-text-muted">
                                {uploadFile ? formatBytes(uploadFile.size) : "PNG, JPG, WEBP, AVIF, SVG or PDF up to 10MB"}
                            </span>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">File Name</label>
                            <span className="text-[10px] text-text-muted">Lowercase &amp; hyphens</span>
                        </div>
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                placeholder={uploadFile ? "e.g. manikanta-pitla-resume" : "Select a file first"}
                                value={customFilename}
                                disabled={!uploadFile}
                                onChange={(e) => {
                                    const cleaned = e.target.value
                                        .toLowerCase()
                                        .replace(/[\s_]+/g, "-")
                                        .replace(/[^a-z0-9-]/g, "")
                                        .replace(/-+/g, "-");
                                    setCustomFilename(cleaned);
                                }}
                                className="w-full bg-surface border border-border-custom rounded-lg pl-3 pr-14 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-accent disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                            {uploadFile && (
                                <span className="absolute right-2 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-surface-elevated text-text-muted border border-border-custom">
                                    .{uploadFile.name.split(".").pop()?.toLowerCase()}
                                </span>
                            )}
                        </div>
                        {uploadFile && (
                            <div className="text-[10px] font-mono text-text-muted mt-1.5 p-2 rounded-md bg-surface-elevated/50 border border-border-custom flex items-center gap-1.5">
                                <span className="text-text-muted shrink-0">Upload target:</span>
                                <span className="text-accent font-semibold truncate">
                                    portfolio-page/{uploadFolder}/
                                    {sanitizeFilename(customFilename) || sanitizeFilename(uploadFile.name.replace(/\.[^/.]+$/, ""))}.
                                    {uploadFile.name.split(".").pop()?.toLowerCase()}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                        <Button variant="outline" onClick={() => handleOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" loading={isUploading} disabled={!uploadFile}>
                            {!isUploading && <Upload size={13} />}
                            <span>{isUploading ? "Uploading..." : "Upload Asset"}</span>
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
