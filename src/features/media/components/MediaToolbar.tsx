"use client";

import { Filter, Folder, FolderOpen, FolderPlus, Grid, List, Search, Trash2, X } from "lucide-react";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import { Button } from "@/components/ui/Button";
import type { MediaAssetType } from "../types";

interface MediaToolbarProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    selectedType: MediaAssetType;
    onTypeChange: (value: MediaAssetType) => void;
    viewMode: "grid" | "list";
    onViewModeChange: (value: "grid" | "list") => void;
    folders: string[];
    selectedFolder: string;
    onFolderChange: (value: string) => void;
    onOpenCreateFolder: () => void;
    onRequestDeleteFolder: (folder: string) => void;
}

const PROTECTED_FOLDERS = ["about", "projects", "resume"];

export default function MediaToolbar({
    searchQuery,
    onSearchChange,
    selectedType,
    onTypeChange,
    viewMode,
    onViewModeChange,
    folders,
    selectedFolder,
    onFolderChange,
    onOpenCreateFolder,
    onRequestDeleteFolder,
}: MediaToolbarProps) {
    return (
        <div className="p-4 rounded-xl border border-border-custom bg-surface mb-6 space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search filename, format, or folder..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full bg-surface-elevated/60 border border-border-custom rounded-lg pl-9 pr-8 py-2 text-xs text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground"
                        >
                            <X size={13} />
                        </button>
                    )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2">
                    <SegmentedTabs
                        variant="compact"
                        ariaLabel="Filter by asset type"
                        value={selectedType}
                        onChange={onTypeChange}
                        items={[
                            { id: "all", label: "All" },
                            { id: "image", label: "Images" },
                            { id: "pdf", label: "PDFs" },
                        ]}
                    />

                    <SegmentedTabs
                        variant="compact"
                        ariaLabel="View layout"
                        value={viewMode}
                        onChange={onViewModeChange}
                        items={[
                            { id: "grid", title: "Grid view", icon: <Grid size={14} />, className: "p-1" },
                            { id: "list", title: "List view", icon: <List size={14} />, className: "p-1" },
                        ]}
                    />
                </div>
            </div>

            <div className="pt-3 border-t border-border-custom flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 flex-1 min-w-0">
                    <span className="text-[10px] font-mono uppercase text-text-muted mr-1 flex items-center gap-1 shrink-0">
                        <Filter size={11} /> Folders:
                    </span>
                    <SegmentedTabs
                        variant="chips"
                        ariaLabel="Folders"
                        value={selectedFolder}
                        onChange={onFolderChange}
                        items={folders.map((folder) => ({
                            id: folder,
                            label: folder,
                            className: "capitalize",
                            icon: selectedFolder === folder ? <FolderOpen size={13} /> : <Folder size={13} />,
                        }))}
                    />
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={onOpenCreateFolder}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-border-custom hover:border-accent bg-surface hover:bg-surface-elevated text-xs font-medium text-text-muted hover:text-accent transition-colors cursor-pointer"
                        title="Create a new folder in Cloudinary"
                    >
                        <FolderPlus size={13} />
                        <span>New Folder</span>
                    </button>

                    {selectedFolder !== "all" && !PROTECTED_FOLDERS.includes(selectedFolder) && (
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => onRequestDeleteFolder(selectedFolder)}
                            title={`Delete empty folder "${selectedFolder}"`}
                        >
                            <Trash2 size={13} />
                            <span>Delete Folder</span>
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
