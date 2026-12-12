"use client";

import { ChevronDown, FolderOpen, Loader2, UploadCloud } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/DropdownMenu";

interface AssetUploadMenuProps {
    onUploadFromComputer: () => void;
    onChooseFromLibrary: () => void;
    isUploading?: boolean;
    label?: string;
    variant?: "outline" | "accent";
    align?: "start" | "center" | "end";
}

export default function AssetUploadMenu({
    onUploadFromComputer,
    onChooseFromLibrary,
    isUploading = false,
    label = "Upload",
    variant = "outline",
    align = "start",
}: AssetUploadMenuProps) {
    const triggerClassName =
        variant === "accent"
            ? "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse hover:bg-accent-hover text-xs font-semibold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            : "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-foreground/[0.04] text-xs font-semibold text-foreground transition-colors cursor-pointer shadow-xs disabled:opacity-50";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button type="button" disabled={isUploading} className={triggerClassName}>
                    {isUploading ? (
                        <>
                            <Loader2 size={13} className={`animate-spin ${variant === "accent" ? "" : "text-accent"}`} />
                            <span>Uploading...</span>
                        </>
                    ) : (
                        <>
                            <UploadCloud size={variant === "accent" ? 14 : 13} className={variant === "accent" ? "" : "text-accent"} />
                            <span>{label}</span>
                            <ChevronDown size={variant === "accent" ? 13 : 12} className={variant === "accent" ? "" : "text-text-muted ml-0.5"} />
                        </>
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={align} className="w-max min-w-[13.5rem]">
                <DropdownMenuItem onClick={onUploadFromComputer} className="whitespace-nowrap">
                    <UploadCloud size={14} className="text-accent shrink-0" />
                    <span>Upload from Computer</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onChooseFromLibrary} className="whitespace-nowrap">
                    <FolderOpen size={14} className="text-accent shrink-0" />
                    <span>Choose from Library</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
