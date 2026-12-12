"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, CloudOff, Copy, ExternalLink, Image as ImageIcon, Key, RefreshCw, Upload } from "lucide-react";
import { toast } from "sonner";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useMediaAssets } from "../hooks/useMediaAssets";
import { isPdfAsset } from "../utils/media-formatters";
import MediaStatsStrip from "./MediaStatsStrip";
import MediaToolbar from "./MediaToolbar";
import MediaAssetGrid from "./MediaAssetGrid";
import MediaAssetTable from "./MediaAssetTable";
import AssetInspectorDialog from "./AssetInspectorDialog";
import UploadAssetDialog from "./UploadAssetDialog";
import CreateFolderDialog from "./CreateFolderDialog";
import type { MediaAsset, MediaAssetType } from "../types";

export default function MediaLibraryView() {
    const [selectedFolder, setSelectedFolder] = useState<string>("all");
    const [selectedType, setSelectedType] = useState<MediaAssetType>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const { copiedKey, copy } = useCopyToClipboard();

    const [activeAsset, setActiveAsset] = useState<MediaAsset | null>(null);
    const [assetToDelete, setAssetToDelete] = useState<MediaAsset | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
    const [folderToDelete, setFolderToDelete] = useState<string | null>(null);
    const [isDeletingFolder, setIsDeletingFolder] = useState(false);
    const [showMissingConfig, setShowMissingConfig] = useState(false);

    const { assets, setAssets, folders, setFolders, folderStats, isLoading, isConfigured, reload } = useMediaAssets({
        folder: selectedFolder,
        type: selectedType,
        search: searchQuery,
        onError: (msg) => toast.error(msg),
    });

    const handleCopyUrl = (url: string, id: string) => {
        void copy(url, id, "URL copied to clipboard!");
    };

    const handleDeleteAsset = async () => {
        if (!assetToDelete) return;
        setIsDeleting(true);
        try {
            const res = await fetch("/api/media", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ public_id: assetToDelete.id, resource_type: assetToDelete.resourceType }),
            });
            if (!res.ok) {
                throw new Error("Failed to delete asset from Cloudinary.");
            }
            toast.success("Asset deleted successfully.");
            setAssets((prev) => prev.filter((a) => a.id !== assetToDelete.id));
            if (activeAsset?.id === assetToDelete.id) setActiveAsset(null);
            setAssetToDelete(null);
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Deletion failed.");
        } finally {
            setIsDeleting(false);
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
            reload();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Failed to delete folder.");
        } finally {
            setIsDeletingFolder(false);
        }
    };

    const totalStorage = folderStats ? folderStats.storage : assets.reduce((sum, item) => sum + item.bytes, 0);
    const totalCount = folderStats ? folderStats.total : assets.length;
    const imageCount = folderStats ? folderStats.images : assets.filter((a) => !isPdfAsset(a)).length;
    const docCount = folderStats ? folderStats.docs : assets.filter((a) => isPdfAsset(a)).length;

    return (
        <CMSPageLayout
            eyebrow="Assets"
            title="Media Library"
            description="Browse, preview, copy URLs, and organize your Cloudinary assets across folders."
            extraActions={
                <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={reload} disabled={isLoading} title="Refresh assets">
                        <RefreshCw size={13} className={isLoading ? "animate-spin text-accent" : ""} />
                        <span className="hidden sm:inline">Refresh</span>
                    </Button>
                    {isConfigured && (
                        <Button onClick={() => setIsUploadOpen(true)}>
                            <Upload size={13} />
                            <span>Upload File</span>
                        </Button>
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
                                    onClick={() =>
                                        void copy(
                                            "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=\nCLOUDINARY_API_KEY=\nCLOUDINARY_API_SECRET=",
                                            "missing-config",
                                            "Environment keys copied to clipboard"
                                        )
                                    }
                                    className="absolute right-2.5 top-2.5 p-1 rounded-md border border-border-custom hover:border-accent text-text-muted hover:text-foreground bg-surface transition-colors cursor-pointer"
                                    title="Copy keys"
                                >
                                    {copiedKey === "missing-config" ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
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
                        <Button variant="secondary" onClick={reload} disabled={isLoading}>
                            <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                            <span>Retry</span>
                        </Button>
                    </div>
                </div>
            ) : (
                <>
                    <MediaStatsStrip totalCount={totalCount} imageCount={imageCount} docCount={docCount} totalStorage={totalStorage} />

                    <MediaToolbar
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        selectedType={selectedType}
                        onTypeChange={setSelectedType}
                        viewMode={viewMode}
                        onViewModeChange={setViewMode}
                        folders={folders}
                        selectedFolder={selectedFolder}
                        onFolderChange={setSelectedFolder}
                        onOpenCreateFolder={() => setIsNewFolderOpen(true)}
                        onRequestDeleteFolder={setFolderToDelete}
                    />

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
                            <Button onClick={() => setIsUploadOpen(true)}>
                                <Upload size={13} /> Upload File
                            </Button>
                        </div>
                    ) : viewMode === "grid" ? (
                        <MediaAssetGrid assets={assets} copiedId={copiedKey} onCopyUrl={handleCopyUrl} onInspect={setActiveAsset} onDelete={setAssetToDelete} />
                    ) : (
                        <MediaAssetTable
                            assets={assets}
                            copiedId={copiedKey}
                            onCopyUrl={handleCopyUrl}
                            onInspect={setActiveAsset}
                            onDelete={setAssetToDelete}
                        />
                    )}
                </>
            )}

            <AssetInspectorDialog
                asset={activeAsset}
                onClose={() => setActiveAsset(null)}
                copiedId={copiedKey}
                onCopyUrl={handleCopyUrl}
                onDelete={setAssetToDelete}
            />

            <UploadAssetDialog
                open={isUploadOpen}
                onOpenChange={setIsUploadOpen}
                folders={folders}
                defaultFolder={selectedFolder !== "all" ? selectedFolder : "about"}
                onUploaded={reload}
            />

            <CreateFolderDialog
                open={isNewFolderOpen}
                onOpenChange={setIsNewFolderOpen}
                existingFolders={folders}
                onCreated={(folderName) => {
                    setFolders((prev) => (prev.includes(folderName) ? prev : [...prev, folderName]));
                    setSelectedFolder(folderName);
                    reload();
                }}
            />

            <ConfirmDialog
                isOpen={Boolean(assetToDelete)}
                onOpenChange={(open) => !open && setAssetToDelete(null)}
                title="Delete Cloudinary Asset?"
                description={`Are you sure you want to delete "${assetToDelete?.filename}"? This will permanently delete the file from your Cloudinary storage.`}
                confirmLabel={isDeleting ? "Deleting..." : "Delete Permanently"}
                destructive
                onConfirm={handleDeleteAsset}
            />

            <ConfirmDialog
                isOpen={Boolean(folderToDelete)}
                onOpenChange={(open) => !open && setFolderToDelete(null)}
                title={`Delete Folder "${folderToDelete}"?`}
                description="This will remove the empty folder from Cloudinary. Folders must be completely empty before deletion."
                confirmLabel={isDeletingFolder ? "Deleting..." : "Delete Folder"}
                destructive
                onConfirm={handleDeleteFolder}
            />
        </CMSPageLayout>
    );
}
