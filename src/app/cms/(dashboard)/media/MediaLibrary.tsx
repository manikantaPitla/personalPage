"use client";

import { useState } from "react";
import { Images, RefreshCw, Upload } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import AssetCard from "@/components/cms/media/AssetCard";
import AssetInspector from "@/components/cms/media/AssetInspector";
import AssetTable from "@/components/cms/media/AssetTable";
import FolderTabs from "@/components/cms/media/FolderTabs";
import MediaStatsStrip from "@/components/cms/media/MediaStatsStrip";
import MediaToolbar from "@/components/cms/media/MediaToolbar";
import NewFolderDialog from "@/components/cms/media/NewFolderDialog";
import UploadDialog from "@/components/cms/media/UploadDialog";
import { useMediaLibrary } from "@/components/cms/media/useMediaLibrary";
import Button from "@/components/cms/ui/Button";
import EmptyState from "@/components/cms/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function MediaLibrary() {
  const library = useMediaLibrary();
  const { assets, isLoading } = library;

  const [activeAsset, setActiveAsset] = useState<MediaAsset | null>(null);
  const [assetToDelete, setAssetToDelete] = useState<MediaAsset | null>(null);
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [newFolderOpen, setNewFolderOpen] = useState(false);

  const uploadFolder = library.selectedFolder !== "all" ? library.selectedFolder : "about";

  const assetActions = {
    copiedId: library.copiedId,
    onOpen: setActiveAsset,
    onCopy: (asset: MediaAsset) => library.copyUrl(asset.url, asset.id),
    onDelete: setAssetToDelete,
  };

  return (
    <CMSPageLayout
      width="wide"
      title="Media library"
      description="Browse, upload and organize the files stored in Cloudinary."
      actions={
        <>
          <Button
            icon={<RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />}
            onClick={() => void library.refresh()}
            disabled={isLoading}
          >
            Refresh
          </Button>
          <Button variant="primary" icon={<Upload size={13} />} onClick={() => setUploadOpen(true)}>
            Upload file
          </Button>
        </>
      }
    >
      {library.stats && <MediaStatsStrip stats={library.stats} />}

      <div className="space-y-4">
        <MediaToolbar
          query={library.searchQuery}
          onQueryChange={library.setSearchQuery}
          type={library.selectedType}
          onTypeChange={library.setSelectedType}
          view={library.viewMode}
          onViewChange={library.setViewMode}
        />
        <FolderTabs
          folders={library.folders}
          selected={library.selectedFolder}
          onSelect={library.setSelectedFolder}
          onNewFolder={() => setNewFolderOpen(true)}
          onDeleteFolder={setFolderToDelete}
        />
      </div>

      {isLoading && assets.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-text-muted">Loading files…</p>
      ) : assets.length === 0 ? (
        <EmptyState
          icon={<Images size={20} />}
          title="No files found"
          description="Try a different search or folder, or upload a new file."
          action={
            <Button
              variant="primary"
              icon={<Upload size={13} />}
              onClick={() => setUploadOpen(true)}
            >
              Upload file
            </Button>
          }
        />
      ) : library.viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {assets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} {...assetActions} />
          ))}
        </div>
      ) : (
        <AssetTable assets={assets} {...assetActions} />
      )}

      <AssetInspector
        asset={activeAsset}
        copied={activeAsset !== null && library.copiedId === activeAsset.id}
        onClose={() => setActiveAsset(null)}
        onCopy={assetActions.onCopy}
        onDelete={setAssetToDelete}
      />

      <UploadDialog
        key={`${uploadOpen}-${uploadFolder}`}
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        folders={library.folders}
        defaultFolder={uploadFolder}
        onUploaded={() => void library.refresh()}
      />

      <NewFolderDialog
        open={newFolderOpen}
        onOpenChange={setNewFolderOpen}
        onCreate={library.createFolder}
      />

      <ConfirmDialog
        isOpen={assetToDelete !== null}
        onOpenChange={(open) => !open && setAssetToDelete(null)}
        title={`Delete "${assetToDelete?.filename ?? "file"}"?`}
        description="This permanently removes the file from Cloudinary. Pages that use it will show a broken image."
        onConfirm={async () => {
          if (!assetToDelete) return;
          if (await library.deleteAsset(assetToDelete)) {
            if (activeAsset?.id === assetToDelete.id) setActiveAsset(null);
            setAssetToDelete(null);
          }
        }}
      />

      <ConfirmDialog
        isOpen={folderToDelete !== null}
        onOpenChange={(open) => !open && setFolderToDelete(null)}
        title={`Delete folder "${folderToDelete ?? ""}"?`}
        description="The folder and every file inside it will be permanently deleted."
        onConfirm={async () => {
          if (!folderToDelete) return;
          if (await library.deleteFolder(folderToDelete)) setFolderToDelete(null);
        }}
      />
    </CMSPageLayout>
  );
}
