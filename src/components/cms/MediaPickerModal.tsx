"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/Dialog";
import { Search, Folder, FolderOpen, FileText, Check, RefreshCw, X, Filter, ImageIcon, CloudOff, ChevronDown, ChevronUp } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";

interface MediaPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (url: string, asset?: MediaAsset) => void;
    accept?: "image" | "pdf" | "all";
    defaultFolder?: string;
    title?: string;
}

function formatBytes(bytes: number, decimals = 1): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

function getThumbnail(asset: MediaAsset): string | null {
    if (asset.isPdf) {
        if (asset.url.includes("/image/upload/")) {
            return asset.url.replace(/\.pdf$/i, ".jpg");
        }
        return null;
    }
    return asset.url;
}

export default function MediaPickerModal({
    isOpen,
    onClose,
    onSelect,
    accept = "all",
    defaultFolder = "all",
    title = "Choose from Media Library",
}: MediaPickerModalProps) {
    const [assets, setAssets] = useState<MediaAsset[]>([]);
    const [folders, setFolders] = useState<string[]>(["all"]);
    const [selectedFolder, setSelectedFolder] = useState<string>(defaultFolder);
    const [selectedType, setSelectedType] = useState<"all" | "image" | "pdf">(accept);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isConfigured, setIsConfigured] = useState(true);
    const [showMissingConfig, setShowMissingConfig] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);

    // Sync props when dialog opens
    useEffect(() => {
        if (isOpen) {
            setSelectedFolder(defaultFolder);
            setSelectedType(accept);
            setSelectedAsset(null);
            setSearchQuery("");
        }
    }, [isOpen, defaultFolder, accept]);

    const loadAssets = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedFolder !== "all") params.set("folder", selectedFolder);
            if (selectedType !== "all") params.set("type", selectedType);
            if (searchQuery) params.set("search", searchQuery);

            const res = await fetch(`/api/media?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                if (data.configured === false) {
                    setIsConfigured(false);
                    setAssets([]);
                    setFolders([]);
                    return;
                }
                setIsConfigured(true);
                setAssets(data.assets || []);
                if (data.folders) setFolders(data.folders);
            }
        } catch (err) {
            console.error("Failed to load assets in picker:", err);
        } finally {
            setIsLoading(false);
        }
    }, [selectedFolder, selectedType, searchQuery]);

    useEffect(() => {
        if (isOpen) {
            loadAssets();
        }
    }, [isOpen, loadAssets]);

    const handleConfirm = () => {
        if (!selectedAsset) return;
        onSelect(selectedAsset.url, selectedAsset);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-3xl bg-surface border-border-custom p-6 max-h-[85vh] flex flex-col">
                <DialogHeader className="mb-3 shrink-0">
                    <DialogTitle className="text-base font-semibold text-foreground">{title}</DialogTitle>
                    <DialogDescription className="text-xs text-text-muted">
                        Select an existing Cloudinary asset to use. Click to select, then click &quot;Use Selected Asset&quot;.
                    </DialogDescription>
                </DialogHeader>

                {/* ── Toolbar: Search & Folder Filter ── */}
                <div className="space-y-2.5 pb-3 border-b border-border-custom shrink-0">
                    <div className="flex items-center gap-2">
                        {/* Search Input */}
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

                        {/* Refresh Button */}
                        <button
                            type="button"
                            onClick={loadAssets}
                            disabled={isLoading}
                            className="p-2 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-text-muted hover:text-foreground transition-colors cursor-pointer shrink-0"
                            title="Refresh"
                        >
                            <RefreshCw size={13} className={isLoading ? "animate-spin text-accent" : ""} />
                        </button>
                    </div>

                    {/* Folder Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                        <span className="text-[10px] font-mono uppercase text-text-muted mr-1 flex items-center gap-1 shrink-0">
                            <Filter size={11} /> Folders:
                        </span>
                        {folders.map((f) => {
                            const isSelected = selectedFolder === f;
                            return (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setSelectedFolder(f)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium shrink-0 transition-all cursor-pointer capitalize ${
                                        isSelected
                                            ? "bg-accent text-text-inverse border-accent font-semibold shadow-xs"
                                            : "bg-surface border-border-custom text-text-muted hover:text-foreground hover:bg-surface-elevated"
                                    }`}
                                >
                                    {isSelected ? <FolderOpen size={11} /> : <Folder size={11} />}
                                    <span>{f}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Assets Grid (Scrollable) ── */}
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
                                const thumbUrl = getThumbnail(asset);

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
                                        {/* Thumbnail Viewport */}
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

                                            {/* Format Badge */}
                                            <span
                                                className={`absolute top-1.5 left-1.5 px-1 py-0.2 rounded text-[8px] font-mono font-bold uppercase backdrop-blur-xs ${
                                                    asset.isPdf ? "bg-red-500/90 text-white" : "bg-black/70 text-white"
                                                }`}
                                            >
                                                {asset.format}
                                            </span>

                                            {/* Selected Overlay Checkmark */}
                                            {isSelected && (
                                                <div className="absolute inset-0 bg-accent/20 flex items-center justify-center backdrop-blur-[1px]">
                                                    <div className="w-7 h-7 rounded-full bg-accent text-text-inverse flex items-center justify-center shadow-md">
                                                        <Check size={16} strokeWidth={3} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Metadata Footer */}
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

                {/* ── Dialog Footer ── */}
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
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-3.5 py-1.5 rounded-lg border border-border-custom text-xs font-semibold text-text-muted hover:text-foreground transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={!selectedAsset}
                            onClick={handleConfirm}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer"
                        >
                            <Check size={13} />
                            <span>Use Selected Asset</span>
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
