"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, ChevronUp, CloudOff, FileText, Filter, Folder, FolderOpen, ImageIcon, RefreshCw, Search, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import { Button } from "@/components/ui/Button";
import { useMediaAssets } from "../hooks/useMediaAssets";
import { formatBytes, getAssetThumbnailUrl } from "../utils/media-formatters";
import type { MediaAsset, MediaAssetType } from "../types";

interface MediaPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (url: string, asset?: MediaAsset) => void;
    accept?: MediaAssetType;
    defaultFolder?: string;
    title?: string;
}

export default function MediaPickerModal({
    isOpen,
    onClose,
    onSelect,
    accept = "all",
    defaultFolder = "all",
    title = "Choose from Media Library",
}: MediaPickerModalProps) {
    const [selectedFolder, setSelectedFolder] = useState<string>(defaultFolder);
    const [selectedType, setSelectedType] = useState<MediaAssetType>(accept);
    const [searchQuery, setSearchQuery] = useState("");
    const [showMissingConfig, setShowMissingConfig] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);

    const { assets, folders, isLoading, isConfigured, reload } = useMediaAssets({
        folder: selectedFolder,
        type: selectedType,
        search: searchQuery,
        enabled: isOpen,
    });

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            setSelectedFolder(defaultFolder);
            setSelectedType(accept);
            setSelectedAsset(null);
            setSearchQuery("");
            onClose();
        }
    };

    const handleConfirm = () => {
        if (!selectedAsset) return;
        onSelect(selectedAsset.url, selectedAsset);
        handleOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-3xl bg-surface border-border-custom p-6 max-h-[85vh] flex flex-col">
                <DialogHeader className="mb-3 shrink-0">
                    <DialogTitle className="text-base font-semibold text-foreground">{title}</DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">
                        Select an existing Cloudinary asset to use. Click to select, then click &quot;Use Selected Asset&quot;.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-2.5 pb-3 border-b border-border-custom shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search filename or format..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-surface-elevated/60 border border-border-custom rounded-lg pl-9 pr-7 py-1.5 text-xs text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground cursor-pointer"
                                >
                                    <X size={12} />
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={reload}
                            disabled={isLoading}
                            className="p-2 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-text-muted hover:text-foreground transition-colors cursor-pointer shrink-0"
                            title="Refresh"
                        >
                            <RefreshCw size={13} className={isLoading ? "animate-spin text-accent" : ""} />
                        </button>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                        <span className="text-[10px] font-mono uppercase text-text-muted mr-1 flex items-center gap-1 shrink-0">
                            <Filter size={11} /> Folders:
                        </span>
                        <SegmentedTabs
                            variant="chips"
                            ariaLabel="Asset folders"
                            value={selectedFolder}
                            onChange={setSelectedFolder}
                            items={folders.map((folder) => ({
                                id: folder,
                                label: folder,
                                className: "px-2.5 py-1 rounded-md text-[11px] capitalize",
                                icon: selectedFolder === folder ? <FolderOpen size={11} /> : <Folder size={11} />,
                            }))}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto min-h-[260px] py-3 pr-1">
                    {isLoading ? (
                        <div className="h-56 flex flex-col items-center justify-center text-center">
                            <RefreshCw size={22} className="animate-spin text-accent mb-2" />
                            <p className="text-xs text-text-muted">Loading assets...</p>
                        </div>
                    ) : !isConfigured ? (
                        <div className="h-56 flex flex-col items-center justify-center text-center border border-dashed border-border-custom rounded-xl p-5">
                            <CloudOff size={22} className="text-amber-500 mb-2" />
                            <p className="text-xs font-semibold text-foreground">Cloudinary Not Configured</p>
                            <p className="text-[11px] text-text-muted mt-0.5 mb-2.5 max-w-xs">Media credentials are not configured in your .env file.</p>
                            <button
                                type="button"
                                onClick={() => setShowMissingConfig((prev) => !prev)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border-custom bg-surface hover:bg-surface-elevated text-[11px] text-text-muted hover:text-foreground transition-colors cursor-pointer"
                            >
                                <span>{showMissingConfig ? "Hide missing config" : "Show missing config"}</span>
                                {showMissingConfig ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                            </button>
                            {showMissingConfig && (
                                <div className="mt-2.5 p-2 rounded-lg bg-surface-elevated border border-border-custom font-mono text-[10px] text-left text-foreground/80 space-y-0.5">
                                    <div>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=</div>
                                    <div>CLOUDINARY_API_KEY=</div>
                                    <div>CLOUDINARY_API_SECRET=</div>
                                </div>
                            )}
                        </div>
                    ) : assets.length === 0 ? (
                        <div className="h-56 flex flex-col items-center justify-center text-center border border-dashed border-border-custom rounded-xl p-6">
                            <ImageIcon size={32} className="text-text-muted/40 mb-2" />
                            <p className="text-xs font-semibold text-foreground">No assets found</p>
                            <p className="text-[11px] text-text-muted mt-1 max-w-xs">
                                {searchQuery
                                    ? `No files matching "${searchQuery}".`
                                    : `No ${accept === "pdf" ? "PDF documents" : accept === "image" ? "images" : "files"} in this folder.`}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {assets.map((asset) => {
                                const isSelected = selectedAsset?.id === asset.id;
                                const thumbUrl = getAssetThumbnailUrl(asset);

                                return (
                                    <div
                                        key={asset.id}
                                        onClick={() => setSelectedAsset(asset)}
                                        className={`group relative rounded-lg border overflow-hidden cursor-pointer transition-all duration-150 flex flex-col bg-surface ${
                                            isSelected
                                                ? "border-accent ring-2 ring-accent shadow-sm"
                                                : "border-border-custom hover:border-accent/50 hover:bg-surface-elevated/40"
                                        }`}
                                    >
                                        <div className="relative aspect-square bg-surface-elevated/50 flex items-center justify-center overflow-hidden">
                                            {thumbUrl ? (
                                                <Image
                                                    src={thumbUrl}
                                                    alt={asset.filename}
                                                    fill
                                                    sizes="160px"
                                                    unoptimized={asset.isPdf}
                                                    className={asset.isPdf ? "object-contain p-2 bg-white/5" : "object-cover"}
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center p-2 text-center">
                                                    <FileText size={28} className={asset.isPdf ? "text-red-500 mb-0.5" : "text-text-muted mb-0.5"} />
                                                    <span className="text-[9px] font-mono text-text-muted uppercase font-bold">{asset.format}</span>
                                                </div>
                                            )}

                                            <span
                                                className={`absolute top-1.5 left-1.5 px-1 py-0.2 rounded text-[8px] font-mono font-bold uppercase backdrop-blur-xs ${
                                                    asset.isPdf ? "bg-red-500/90 text-white" : "bg-black/70 text-white"
                                                }`}
                                            >
                                                {asset.format}
                                            </span>

                                            {isSelected && (
                                                <div className="absolute inset-0 bg-accent/20 flex items-center justify-center backdrop-blur-[1px]">
                                                    <div className="w-7 h-7 rounded-full bg-accent text-text-inverse flex items-center justify-center shadow-md">
                                                        <Check size={16} strokeWidth={3} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-2 border-t border-border-custom flex flex-col justify-between flex-1 gap-0.5">
                                            <span
                                                className={`text-[11px] font-medium truncate ${isSelected ? "text-accent font-semibold" : "text-foreground"}`}
                                                title={asset.filename}
                                            >
                                                {asset.filename}
                                            </span>
                                            <span className="text-[9px] font-mono text-text-muted">{formatBytes(asset.bytes)}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="pt-3 border-t border-border-custom flex items-center justify-between shrink-0">
                    <div className="text-xs truncate max-w-xs text-text-muted">
                        {selectedAsset ? (
                            <span className="flex items-center gap-1.5">
                                <span className="text-foreground font-semibold truncate">{selectedAsset.filename}</span>
                                <span className="font-mono text-[10px]">({formatBytes(selectedAsset.bytes)})</span>
                            </span>
                        ) : (
                            <span>No asset selected</span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" size="sm" disabled={!selectedAsset} onClick={handleConfirm}>
                            <Check size={13} />
                            <span>Use Selected Asset</span>
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
