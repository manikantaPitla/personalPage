"use client";

import { useState } from "react";
import { FolderPlus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";

interface CreateFolderDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    existingFolders: string[];
    onCreated: (folderName: string) => void;
}

export default function CreateFolderDialog({ open, onOpenChange, existingFolders, onCreated }: CreateFolderDialogProps) {
    const [folderName, setFolderName] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const previewSlug = folderName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) setFolderName("");
        onOpenChange(nextOpen);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!previewSlug) {
            toast.error("Please enter a valid folder name.");
            return;
        }
        if (existingFolders.includes(previewSlug)) {
            toast.error("A folder with this name already exists.");
            return;
        }

        setIsCreating(true);
        try {
            const res = await fetch("/api/media", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "create_folder", folderName: previewSlug }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to create folder.");
            }

            toast.success(`Folder "${previewSlug}" created successfully!`);
            handleOpenChange(false);
            onCreated(previewSlug);
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Failed to create folder.");
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-sm bg-surface border-border-custom p-6">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-base font-semibold flex items-center gap-2">
                        <FolderPlus size={18} className="text-accent" />
                        <span>Create New Folder</span>
                    </DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">Add a new folder in Cloudinary to organize your assets.</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">Folder Name</label>
                        <input
                            type="text"
                            value={folderName}
                            onChange={(e) => setFolderName(e.target.value)}
                            placeholder="e.g. certificates, blog, awards"
                            autoFocus
                            className="w-full bg-surface border border-border-custom rounded-lg px-3 py-2 text-xs font-mono text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                        />
                        <p className="text-[10px] text-text-muted mt-1.5 font-mono">
                            Location: <span className="text-accent font-semibold">portfolio-page/{previewSlug || "folder-name"}</span>
                        </p>
                    </div>

                    <div className="pt-2 flex items-center justify-end gap-2">
                        <Button variant="outline" onClick={() => handleOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" loading={isCreating} disabled={!folderName.trim()}>
                            {!isCreating && <FolderPlus size={13} />}
                            <span>{isCreating ? "Creating..." : "Create Folder"}</span>
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
