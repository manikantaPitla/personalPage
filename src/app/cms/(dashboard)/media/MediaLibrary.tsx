"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import {
    Folder,
    FolderOpen,
    Image as ImageIcon,
    FileText,
    Copy,
    Check,
    Eye,
    Trash2,
    ExternalLink,
    Upload,
    Search,
    RefreshCw,
    Grid,
    List,
    Filter,
    Layers,
    ArrowUpRight,
    HardDrive,
    FileCode,
    X,
    UploadCloud,
    FolderPlus,
    CloudOff,
    Key,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import Image from "next/image";
import type { MediaAsset } from "@/app/api/media/route";

function formatBytes(bytes: number, decimals = 1): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

function sanitizeFilename(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/[\s_]+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function formatDate(dateStr: string): string {
    try {
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    } catch {
        return dateStr;
    }
}

function isAssetPdf(asset: MediaAsset): boolean {
    return asset.isPdf || asset.format?.toLowerCase() === "pdf" || asset.url.toLowerCase().endsWith(".pdf") || asset.filename.toLowerCase().endsWith(".pdf");
}

function getThumbnailUrl(asset: MediaAsset): string | null {
    if (isAssetPdf(asset)) {
        // If it's a PDF stored under Cloudinary's image bucket (e.g. /image/upload/...), rasterize page 1 to jpg!
        if (asset.url.includes("/image/upload/")) {
            return asset.url.replace(/\.pdf$/i, ".jpg");
        }
        // If it's stored under raw bucket (e.g. /raw/upload/...), Cloudinary cannot rasterize it -> fallback to icon
        return null;
    }
    return asset.url;
}

function AssetThumbnail({ asset }: { asset: MediaAsset }) {
    const [hasError, setHasError] = useState(false);
    const isPdf = isAssetPdf(asset);
    const thumbUrl = getThumbnailUrl(asset);

    if (!thumbUrl || hasError) {
        return (
            <div className="flex flex-col items-center justify-center p-4 text-center">
                <FileText size={40} className={isPdf ? "text-red-500 mb-1" : "text-text-muted mb-1"} />
                <span className="text-[10px] font-mono text-text-muted uppercase font-bold">{asset.format}</span>
            </div>
        );
    }

    return (
        <Image
            src={thumbUrl}
            alt={asset.filename}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
            className={
                isPdf
                    ? "object-contain p-2 group-hover:scale-105 transition-transform duration-300 bg-white/5"
                    : "object-cover group-hover:scale-105 transition-transform duration-300"
            }
            unoptimized={isPdf}
            onError={() => setHasError(true)}
        />
    );
}

function AssetMiniIcon({ asset }: { asset: MediaAsset }) {
    const [hasError, setHasError] = useState(false);
    const isPdf = isAssetPdf(asset);
    const thumbUrl = getThumbnailUrl(asset);

    if (!thumbUrl || hasError) {
        return <FileText size={16} className={isPdf ? "text-red-500" : "text-text-muted"} />;
    }

    return <Image src={thumbUrl} alt={asset.filename} fill className="object-cover" unoptimized={isPdf} onError={() => setHasError(true)} />;
}

export default function MediaLibrary() {
    const [assets, setAssets] = useState<MediaAsset[]>([]);
    const [folders, setFolders] = useState<string[]>(["all"]);
    const [selectedFolder, setSelectedFolder] = useState<string>("all");
    const [selectedType, setSelectedType] = useState<"all" | "image" | "pdf">("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [isLoading, setIsLoading] = useState(true);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Inspector modal
    const [activeAsset, setActiveAsset] = useState<MediaAsset | null>(null);

    // Delete modal state
    const [assetToDelete, setAssetToDelete] = useState<MediaAsset | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Upload modal state
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadFolder, setUploadFolder] = useState("about");
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [customFilename, setCustomFilename] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    // Folder scope stats
    const [folderStats, setFolderStats] = useState<{
        total: number;
        images: number;
        docs: number;
        storage: number;
    } | null>(null);

    // New Folder modal state
    const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
    const [newFolderName, setNewFolderName] = useState("");
    const [isCreatingFolder, setIsCreatingFolder] = useState(false);

    // Folder delete state
    const [folderToDelete, setFolderToDelete] = useState<string | null>(null);
    const [isDeletingFolder, setIsDeletingFolder] = useState(false);
    const [isConfigured, setIsConfigured] = useState(true);
    const [showMissingConfig, setShowMissingConfig] = useState(false);
    const [copiedConfig, setCopiedConfig] = useState(false);

    const fetchAssets = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedFolder !== "all") params.set("folder", selectedFolder);
            if (selectedType !== "all") params.set("type", selectedType);
            if (searchQuery) params.set("search", searchQuery);

            const res = await fetch(`/api/media?${params.toString()}`);
            if (!res.ok) {
                throw new Error("Failed to load assets.");
            }
            const data = await res.json();
            if (data.configured === false) {
                setIsConfigured(false);
                setAssets([]);
                setFolders([]);
                return;
            }
            setIsConfigured(true);
            setAssets(data.assets || []);
            if (data.folders) {
                setFolders(data.folders);
            }
            if (data.stats) {
                setFolderStats(data.stats);
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to fetch Cloudinary assets.");
        } finally {
            setIsLoading(false);
        }
    }, [selectedFolder, selectedType, searchQuery]);

    useEffect(() => {
        fetchAssets();
    }, [fetchAssets]);

    const copyToClipboard = (url: string, id: string) => {
        navigator.clipboard.writeText(url);
        setCopiedId(id);
        toast.success("URL copied to clipboard!");
        setTimeout(() => {
            setCopiedId(null);
        }, 2000);
    };

    const handleDelete = async () => {
        if (!assetToDelete) return;
        setIsDeleting(true);
        try {
            const res = await fetch("/api/media", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    public_id: assetToDelete.id,
                    resource_type: assetToDelete.resourceType,
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to delete asset from Cloudinary.");
            }

            toast.success("Asset deleted successfully.");
            setAssets((prev) => prev.filter((a) => a.id !== assetToDelete.id));
            if (activeAsset?.id === assetToDelete.id) {
                setActiveAsset(null);
            }
            setAssetToDelete(null);
        } catch (err: any) {
            toast.error(err.message || "Deletion failed.");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        const sanitized = newFolderName
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "");

        if (!sanitized) {
            toast.error("Please enter a valid folder name.");
            return;
        }

        if (folders.includes(sanitized)) {
            toast.error("A folder with this name already exists.");
            return;
        }

        setIsCreatingFolder(true);
        try {
            const res = await fetch("/api/media", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "create_folder", folderName: sanitized }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to create folder.");
            }

            toast.success(`Folder "${sanitized}" created successfully!`);
            setFolders((prev) => (prev.includes(sanitized) ? prev : [...prev, sanitized]));
            setSelectedFolder(sanitized);
            setIsNewFolderOpen(false);
            setNewFolderName("");
            fetchAssets();
        } catch (err: any) {
            toast.error(err.message || "Failed to create folder.");
        } finally {
            setIsCreatingFolder(false);
        }
    };

    const handleDeleteFolder = async () => {
        if (!folderToDelete) return;
        setIsDeletingFolder(true);
        try {
            const res = await fetch("/api/media", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "delete_folder", folderName: folderToDelete }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to delete folder.");
            }

            toast.success(`Folder "${folderToDelete}" deleted!`);
            setFolders((prev) => prev.filter((f) => f !== folderToDelete));
            setSelectedFolder("all");
            setFolderToDelete(null);
            fetchAssets();
        } catch (err: any) {
            toast.error(err.message || "Failed to delete folder.");
        } finally {
            setIsDeletingFolder(false);
        }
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

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadFile) {
            toast.error("Please select a file to upload.");
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", uploadFile);
            formData.append("subfolder", uploadFolder);

            const baseName = uploadFile.name.replace(/\.[^/.]+$/, "");
            const finalName = sanitizeFilename(customFilename) || sanitizeFilename(baseName);
            if (!finalName) {
                toast.error("Please provide a valid file name.");
                setIsUploading(false);
                return;
            }
            formData.append("filename", finalName);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Upload failed.");
            }

            toast.success("File uploaded to Cloudinary successfully!");
            setIsUploadOpen(false);
            setUploadFile(null);
            setCustomFilename("");
            fetchAssets();
        } catch (err: any) {
            toast.error(err.message || "Upload failed.");
        } finally {
            setIsUploading(false);
        }
    };

    // Stats: use folderStats when available for accurate global totals
    const totalStorage = folderStats ? folderStats.storage : assets.reduce((sum, item) => sum + (item.bytes || 0), 0);
    const totalCount = folderStats ? folderStats.total : assets.length;
    const imageCount = folderStats ? folderStats.images : assets.filter((a) => !isAssetPdf(a)).length;
    const docCount = folderStats ? folderStats.docs : assets.filter((a) => isAssetPdf(a)).length;

    return (
        <CMSPageLayout
            eyebrow="Assets"
            title="Media Library"
            description="Browse, preview, copy URLs, and organize your Cloudinary assets across folders."
            actions={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchAssets}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-text-muted hover:text-foreground transition-colors cursor-pointer"
                        title="Refresh assets"
                    >
                        <RefreshCw size={13} className={isLoading ? "animate-spin text-accent" : ""} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                    {isConfigured && (
                        <button
                            type="button"
                            onClick={() => {
                                setUploadFolder(selectedFolder !== "all" ? selectedFolder : "about");
                                setIsUploadOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shadow-xs cursor-pointer"
                        >
                            <Upload size={13} />
                            <span>Upload File</span>
                        </button>
                    )}
                </div>
            }
        >
            {!isLoading && !isConfigured ? (
                <div className="rounded-2xl border border-border-custom bg-surface p-6 sm:p-8 text-center max-w-md mx-auto my-12 shadow-xs">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto mb-4">
                        <CloudOff size={22} />
                    </div>
                    <h2 className="text-base font-semibold text-foreground mb-1">Cloudinary Not Configured</h2>
                    <p className="text-xs text-text-muted mb-4 max-w-xs mx-auto leading-relaxed">
                        Media storage credentials are not configured in your{" "}
                        <code className="px-1 py-0.5 rounded bg-surface-elevated font-mono text-[11px] text-foreground">.env</code> file.
                    </p>

                    <div className="mb-5">
                        <button
                            type="button"
                            onClick={() => setShowMissingConfig((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-medium text-text-muted hover:text-foreground transition-colors cursor-pointer"
                        >
                            <Key size={12} className="text-accent" />
                            <span>{showMissingConfig ? "Hide missing config" : "Show missing config"}</span>
                            {showMissingConfig ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>

                        {showMissingConfig && (
                            <div className="mt-3 rounded-xl border border-border-custom bg-surface-elevated/70 p-3 text-left text-xs font-mono relative transition-all">
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard.writeText("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=\nCLOUDINARY_API_KEY=\nCLOUDINARY_API_SECRET=");
                                        setCopiedConfig(true);
                                        toast.success("Environment keys copied to clipboard");
                                        setTimeout(() => setCopiedConfig(false), 2000);
                                    }}
                                    className="absolute right-2.5 top-2.5 p-1 rounded-md border border-border-custom hover:border-accent text-text-muted hover:text-foreground bg-surface transition-colors cursor-pointer"
                                    title="Copy keys"
                                >
                                    {copiedConfig ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                                </button>
                                <div className="text-foreground/90 space-y-1 pr-7 text-[11px]">
                                    <div>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=</div>
                                    <div>CLOUDINARY_API_KEY=</div>
                                    <div>CLOUDINARY_API_SECRET=</div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-center gap-2.5">
                        <a
                            href="https://cloudinary.com/console"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shadow-xs"
                        >
                            <span>Open Console</span>
                            <ExternalLink size={12} />
                        </a>
                        <button
                            type="button"
                            onClick={fetchAssets}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-custom bg-surface hover:bg-surface-elevated text-xs font-semibold text-foreground transition-colors cursor-pointer"
                        >
                            <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                            <span>Retry</span>
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    {/* ── Stats Summary Strip ── */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
                        <div className="p-3.5 rounded-xl border border-border-custom bg-surface">
                            <div className="flex items-center justify-between text-text-muted mb-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider">Total Assets</span>
                                <Layers size={14} className="text-accent" />
                            </div>
                            <div className="text-xl font-bold font-mono text-foreground">{totalCount}</div>
                        </div>

                        <div className="p-3.5 rounded-xl border border-border-custom bg-surface">
                            <div className="flex items-center justify-between text-text-muted mb-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider">Images</span>
                                <ImageIcon size={14} className="text-blue-500" />
                            </div>
                            <div className="text-xl font-bold font-mono text-foreground">{imageCount}</div>
                        </div>

                        <div className="p-3.5 rounded-xl border border-border-custom bg-surface">
                            <div className="flex items-center justify-between text-text-muted mb-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider">Documents</span>
                                <FileText size={14} className="text-red-500" />
                            </div>
                            <div className="text-xl font-bold font-mono text-foreground">{docCount}</div>
                        </div>

                        <div className="p-3.5 rounded-xl border border-border-custom bg-surface">
                            <div className="flex items-center justify-between text-text-muted mb-1">
                                <span className="text-[10px] font-mono uppercase tracking-wider">Storage</span>
                                <HardDrive size={14} className="text-emerald-500" />
                            </div>
                            <div className="text-xl font-bold font-mono text-foreground">{formatBytes(totalStorage)}</div>
                        </div>
                    </div>

                    {/* ── Toolbar: Search, Type Filters, and View Switcher ── */}
                    <div className="p-4 rounded-xl border border-border-custom bg-surface mb-6 space-y-3">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                            {/* Search Bar */}
                            <div className="relative flex-1 max-w-md">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                                <input
                                    type="text"
                                    placeholder="Search filename, format, or folder..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-surface-elevated/60 border border-border-custom rounded-lg pl-9 pr-8 py-2 text-xs text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground"
                                    >
                                        <X size={13} />
                                    </button>
                                )}
                            </div>

                            {/* Controls: Type tabs & View Switch */}
                            <div className="flex items-center justify-between sm:justify-end gap-2">
                                {/* Filter Pills */}
                                <div className="inline-flex items-center p-1 rounded-lg bg-surface-elevated/70 border border-border-custom text-xs">
                                    {(["all", "image", "pdf"] as const).map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setSelectedType(type)}
                                            className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                                                selectedType === type
                                                    ? "bg-surface text-accent font-semibold shadow-xs"
                                                    : "text-text-muted hover:text-foreground"
                                            }`}
                                        >
                                            {type === "all" ? "All" : type === "image" ? "Images" : "PDFs"}
                                        </button>
                                    ))}
                                </div>

                                {/* Grid / List Switcher */}
                                <div className="inline-flex items-center p-1 rounded-lg bg-surface-elevated/70 border border-border-custom">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode("grid")}
                                        className={`p-1 rounded-md transition-colors cursor-pointer ${
                                            viewMode === "grid" ? "bg-surface text-accent shadow-xs" : "text-text-muted hover:text-foreground"
                                        }`}
                                        title="Grid view"
                                    >
                                        <Grid size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode("list")}
                                        className={`p-1 rounded-md transition-colors cursor-pointer ${
                                            viewMode === "list" ? "bg-surface text-accent shadow-xs" : "text-text-muted hover:text-foreground"
                                        }`}
                                        title="List view"
                                    >
                                        <List size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* ── Folder Navigation Tabs ── */}
                        <div className="pt-3 border-t border-border-custom flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 flex-1 min-w-0">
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
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium shrink-0 transition-all cursor-pointer ${
                                                isSelected
                                                    ? "bg-accent text-text-inverse border-accent font-semibold shadow-xs"
                                                    : "bg-surface border-border-custom text-text-muted hover:text-foreground hover:bg-surface-elevated"
                                            }`}
                                        >
                                            {isSelected ? <FolderOpen size={13} /> : <Folder size={13} />}
                                            <span className="capitalize">{f}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                                {/* New Folder Button */}
                                <button
                                    type="button"
                                    onClick={() => setIsNewFolderOpen(true)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-border-custom hover:border-accent bg-surface hover:bg-surface-elevated text-xs font-medium text-text-muted hover:text-accent transition-colors cursor-pointer"
                                    title="Create a new folder in Cloudinary"
                                >
                                    <FolderPlus size={13} />
                                    <span>New Folder</span>
                                </button>

                                {/* Delete Folder Button: ONLY shown when that specific folder is opened and not a protected system folder */}
                                {selectedFolder !== "all" && !["about", "projects", "resume"].includes(selectedFolder) && (
                                    <button
                                        type="button"
                                        onClick={() => setFolderToDelete(selectedFolder)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-xs font-medium text-red-500 transition-colors cursor-pointer"
                                        title={`Delete empty folder "${selectedFolder}"`}
                                    >
                                        <Trash2 size={13} />
                                        <span>Delete Folder</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ── Assets Display ── */}
                    {isLoading ? (
                        <div className="py-24 text-center">
                            <RefreshCw size={24} className="animate-spin text-accent mx-auto mb-3" />
                            <p className="text-sm text-text-muted">Loading assets from Cloudinary...</p>
                        </div>
                    ) : assets.length === 0 ? (
                        <div className="py-20 text-center rounded-2xl border border-dashed border-border-custom bg-surface p-8">
                            <ImageIcon size={36} className="text-text-muted/40 mx-auto mb-3" />
                            <h3 className="text-sm font-semibold text-foreground mb-1">No assets found</h3>
                            <p className="text-xs text-text-muted max-w-sm mx-auto mb-4">
                                {searchQuery
                                    ? `No results matching "${searchQuery}". Try a different keyword.`
                                    : `No files uploaded in this folder yet. Click "Upload File" to add one.`}
                            </p>
                            <button
                                type="button"
                                onClick={() => setIsUploadOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
                            >
                                <Upload size={13} /> Upload File
                            </button>
                        </div>
                    ) : viewMode === "grid" ? (
                        /* ── Grid View (5 per row on large screen) ── */
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-3 sm:gap-4">
                            {assets.map((asset) => {
                                return (
                                    <div
                                        key={asset.id}
                                        className="group flex flex-col rounded-xl border border-border-custom bg-surface hover:border-accent/50 hover:shadow-md transition-all duration-200 overflow-hidden"
                                    >
                                        {/* Media Thumbnail Container */}
                                        <div
                                            className="relative aspect-square bg-surface-elevated/40 flex items-center justify-center overflow-hidden cursor-pointer"
                                            onClick={() => setActiveAsset(asset)}
                                        >
                                            <AssetThumbnail asset={asset} />

                                            {/* Format Badge */}
                                            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-black/70 text-white backdrop-blur-xs">
                                                {asset.format}
                                            </span>

                                            {/* Hover Overlay Actions */}
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        copyToClipboard(asset.url, asset.id);
                                                    }}
                                                    className="w-8 h-8 rounded-lg bg-surface/90 hover:bg-surface text-foreground flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Copy URL"
                                                >
                                                    {copiedId === asset.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setActiveAsset(asset);
                                                    }}
                                                    className="w-8 h-8 rounded-lg bg-surface/90 hover:bg-surface text-foreground flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Preview"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setAssetToDelete(asset);
                                                    }}
                                                    className="w-8 h-8 rounded-lg bg-surface/90 hover:bg-red-500 hover:text-white text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Card Meta Footer (Without folder name) */}
                                        <div className="p-2.5 flex flex-col justify-between flex-1 gap-1 border-t border-border-custom bg-surface">
                                            <span
                                                className="text-xs font-semibold text-foreground truncate group-hover:text-accent transition-colors"
                                                title={asset.filename}
                                            >
                                                {asset.filename}
                                            </span>
                                            <div className="text-[10px] text-text-muted font-mono">{formatBytes(asset.bytes)}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        /* ── List View ── */
                        <div className="rounded-xl border border-border-custom bg-surface overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-surface-elevated/60 text-text-muted font-mono uppercase text-[10px] border-b border-border-custom">
                                        <tr>
                                            <th className="px-4 py-3">Asset</th>
                                            <th className="px-4 py-3">Folder</th>
                                            <th className="px-4 py-3">Format</th>
                                            <th className="px-4 py-3">Size</th>
                                            <th className="px-4 py-3">Uploaded</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-custom">
                                        {assets.map((asset) => (
                                            <tr
                                                key={asset.id}
                                                className="hover:bg-surface-elevated/40 transition-colors group cursor-pointer"
                                                onClick={() => setActiveAsset(asset)}
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-surface-elevated flex items-center justify-center relative shrink-0">
                                                            <AssetMiniIcon asset={asset} />
                                                        </div>
                                                        <span className="font-semibold text-foreground group-hover:text-accent truncate max-w-[200px] sm:max-w-xs">
                                                            {asset.filename}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-text-muted capitalize">{asset.folder}</td>
                                                <td className="px-4 py-3 font-mono uppercase text-text-muted">{asset.format}</td>
                                                <td className="px-4 py-3 font-mono text-text-muted">{formatBytes(asset.bytes)}</td>
                                                <td className="px-4 py-3 text-text-muted">{formatDate(asset.createdAt)}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                                        <button
                                                            type="button"
                                                            onClick={() => copyToClipboard(asset.url, asset.id)}
                                                            className="p-1.5 rounded-lg border border-border-custom hover:border-accent text-text-muted hover:text-accent transition-colors"
                                                            title="Copy URL"
                                                        >
                                                            {copiedId === asset.id ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => window.open(asset.url, "_blank")}
                                                            className="p-1.5 rounded-lg border border-border-custom hover:border-accent text-text-muted hover:text-accent transition-colors"
                                                            title="Open in new tab"
                                                        >
                                                            <ExternalLink size={13} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setAssetToDelete(asset)}
                                                            className="p-1.5 rounded-lg border border-border-custom hover:border-red-500 text-text-muted hover:text-red-500 transition-colors"
                                                            title="Delete asset"
                                                        >
                                                            <Trash2 size={13} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* ── Asset Lightbox / Inspector Dialog ── */}
            <Dialog open={!!activeAsset} onOpenChange={(open) => !open && setActiveAsset(null)}>
                {activeAsset && (
                    <DialogContent className="max-w-2xl bg-surface border-border-custom p-6">
                        <DialogHeader className="mb-4">
                            <DialogTitle className="text-base font-semibold truncate pr-6">{activeAsset.filename}</DialogTitle>
                            <DialogDescription className="text-xs text-text-muted font-mono">{activeAsset.id}</DialogDescription>
                        </DialogHeader>

                        {/* Preview Body */}
                        <div className="space-y-4">
                            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border-custom bg-surface-elevated/40 flex items-center justify-center">
                                {!isAssetPdf(activeAsset) ? (
                                    <Image src={activeAsset.url} alt={activeAsset.filename} fill className="object-contain" />
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-6 text-center w-full h-full">
                                        {getThumbnailUrl(activeAsset) ? (
                                            <div className="relative w-full h-44 mb-3">
                                                <Image
                                                    src={getThumbnailUrl(activeAsset)!}
                                                    alt={activeAsset.filename}
                                                    fill
                                                    className="object-contain"
                                                    unoptimized
                                                />
                                            </div>
                                        ) : (
                                            <FileText size={48} className="text-red-500 mb-2" />
                                        )}
                                        <span className="text-sm font-semibold text-foreground">{activeAsset.filename}</span>
                                        <a
                                            href={activeAsset.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shadow-xs"
                                        >
                                            <ExternalLink size={13} /> View Full PDF Document
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Asset Metadata Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl border border-border-custom bg-surface-elevated/40 text-xs">
                                <div>
                                    <span className="font-mono text-[10px] uppercase text-text-muted block">Format</span>
                                    <span className="font-semibold uppercase">{activeAsset.format}</span>
                                </div>
                                <div>
                                    <span className="font-mono text-[10px] uppercase text-text-muted block">File Size</span>
                                    <span className="font-semibold font-mono">{formatBytes(activeAsset.bytes)}</span>
                                </div>
                                <div>
                                    <span className="font-mono text-[10px] uppercase text-text-muted block">Dimensions</span>
                                    <span className="font-semibold font-mono">
                                        {activeAsset.width && activeAsset.height ? `${activeAsset.width} × ${activeAsset.height}` : "Document"}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-mono text-[10px] uppercase text-text-muted block">Uploaded</span>
                                    <span className="font-semibold">{formatDate(activeAsset.createdAt)}</span>
                                </div>
                            </div>

                            {/* Cloudinary URL Bar */}
                            <div>
                                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1">
                                    Cloudinary URL
                                </label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        readOnly
                                        value={activeAsset.url}
                                        className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-2 text-xs font-mono text-foreground focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(activeAsset.url, activeAsset.id)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shrink-0 cursor-pointer"
                                    >
                                        {copiedId === activeAsset.id ? <Check size={14} /> : <Copy size={14} />}
                                        <span>{copiedId === activeAsset.id ? "Copied" : "Copy URL"}</span>
                                    </button>
                                </div>
                            </div>

                            {/* Footer Actions */}
                            <div className="pt-2 flex items-center justify-between border-t border-border-custom">
                                <a
                                    href={activeAsset.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-foreground transition-colors"
                                >
                                    <ExternalLink size={13} /> Open in browser
                                </a>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAssetToDelete(activeAsset);
                                        setActiveAsset(null);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-semibold transition-colors cursor-pointer"
                                >
                                    <Trash2 size={13} /> Delete Asset
                                </button>
                            </div>
                        </div>
                    </DialogContent>
                )}
            </Dialog>

            {/* ── Upload Modal ── */}
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                <DialogContent className="max-w-md bg-surface border-border-custom p-6">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-base font-semibold">Upload New Asset</DialogTitle>
                        <DialogDescription className="text-xs text-text-muted">Upload images or PDF documents to Cloudinary storage.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUpload} className="space-y-4">
                        {/* Target Folder Selector */}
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

                        {/* File Dropzone */}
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

                        {/* Custom File Name Input */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">File Name</label>
                                <span className="text-[10px] text-text-muted">Lowercase & hyphens</span>
                            </div>
                            <div className="relative flex items-center">
                                <input
                                    type="text"
                                    placeholder={uploadFile ? "e.g. manikanta-pitla-resume" : "Select a file first"}
                                    value={customFilename}
                                    disabled={!uploadFile}
                                    onChange={(e) => {
                                        // Live sanitization: lowercase, spaces & underscores -> hyphens, strip specials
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

                        {/* Actions */}
                        <div className="pt-2 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsUploadOpen(false);
                                    setUploadFile(null);
                                    setCustomFilename("");
                                }}
                                className="px-3.5 py-2 rounded-lg border border-border-custom text-xs font-semibold text-text-muted hover:text-foreground transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!uploadFile || isUploading}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
                            >
                                {isUploading ? <RefreshCw size={13} className="animate-spin" /> : <Upload size={13} />}
                                <span>{isUploading ? "Uploading..." : "Upload Asset"}</span>
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* ── Delete Confirmation Dialog ── */}
            <ConfirmDialog
                isOpen={!!assetToDelete}
                onOpenChange={(open) => !open && setAssetToDelete(null)}
                title="Delete Cloudinary Asset?"
                description={`Are you sure you want to delete "${assetToDelete?.filename}"? This will permanently delete the file from your Cloudinary storage.`}
                confirmLabel={isDeleting ? "Deleting..." : "Delete Permanently"}
                destructive
                onConfirm={handleDelete}
            />

            {/* ── New Folder Modal ── */}
            <Dialog open={isNewFolderOpen} onOpenChange={setIsNewFolderOpen}>
                <DialogContent className="max-w-sm bg-surface border-border-custom p-6">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-base font-semibold flex items-center gap-2">
                            <FolderPlus size={18} className="text-accent" />
                            <span>Create New Folder</span>
                        </DialogTitle>
                        <DialogDescription className="text-xs text-text-muted">Add a new folder in Cloudinary to organize your assets.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateFolder} className="space-y-4">
                        <div>
                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1.5">Folder Name</label>
                            <input
                                type="text"
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                placeholder="e.g. certificates, blog, awards"
                                autoFocus
                                className="w-full bg-surface border border-border-custom rounded-lg px-3 py-2 text-xs font-mono text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent"
                            />
                            <p className="text-[10px] text-text-muted mt-1.5 font-mono">
                                Location:{" "}
                                <span className="text-accent font-semibold">
                                    portfolio-page/
                                    {newFolderName
                                        .trim()
                                        .toLowerCase()
                                        .replace(/[^a-z0-9_-]/g, "-")
                                        .replace(/-+/g, "-") || "folder-name"}
                                </span>
                            </p>
                        </div>

                        <div className="pt-2 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsNewFolderOpen(false);
                                    setNewFolderName("");
                                }}
                                className="px-3.5 py-2 rounded-lg border border-border-custom text-xs font-semibold text-text-muted hover:text-foreground transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!newFolderName.trim() || isCreatingFolder}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
                            >
                                {isCreatingFolder ? <RefreshCw size={13} className="animate-spin" /> : <FolderPlus size={13} />}
                                <span>{isCreatingFolder ? "Creating..." : "Create Folder"}</span>
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* ── Delete Folder Confirmation Dialog ── */}
            <ConfirmDialog
                isOpen={!!folderToDelete}
                onOpenChange={(open) => !open && setFolderToDelete(null)}
                title={`Delete Folder "${folderToDelete}"?`}
                description={`Are you sure you want to delete folder "${folderToDelete}" from Cloudinary? Note that Cloudinary only allows deleting folders that are completely empty.`}
                confirmLabel={isDeletingFolder ? "Deleting..." : "Delete Folder"}
                destructive
                onConfirm={handleDeleteFolder}
            />
        </CMSPageLayout>
    );
}
