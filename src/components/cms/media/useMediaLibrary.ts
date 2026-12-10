"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { MediaAsset } from "@/app/api/media/route";
import {
  errorMessage,
  sanitizeFolderName,
  type AssetTypeFilter,
  type AssetViewMode,
} from "@/components/cms/media/asset-utils";

export interface MediaStats {
  total: number;
  images: number;
  docs: number;
  storage: number;
}

interface MediaResponse {
  assets?: MediaAsset[];
  folders?: string[];
  stats?: MediaStats;
  error?: string;
}

const jsonHeaders = { "Content-Type": "application/json" } as const;

/** Owns the library's data, filters and folder/asset mutations. The page only renders. */
export function useMediaLibrary() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folders, setFolders] = useState<string[]>(["all"]);
  const [stats, setStats] = useState<MediaStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedFolder, setSelectedFolder] = useState("all");
  const [selectedType, setSelectedType] = useState<AssetTypeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<AssetViewMode>("grid");

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedFolder !== "all") params.set("folder", selectedFolder);
      if (selectedType !== "all") params.set("type", selectedType);
      if (searchQuery) params.set("search", searchQuery);

      const res = await fetch(`/api/media?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load assets.");
      const data: MediaResponse = await res.json();
      setAssets(data.assets || []);
      if (data.folders) setFolders(data.folders);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to fetch Cloudinary assets."));
    } finally {
      setIsLoading(false);
    }
  }, [selectedFolder, selectedType, searchQuery]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const copyUrl = useCallback((url: string, id: string) => {
    void navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success("URL copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const deleteAsset = useCallback(async (asset: MediaAsset): Promise<boolean> => {
    try {
      const res = await fetch("/api/media", {
        method: "DELETE",
        headers: jsonHeaders,
        body: JSON.stringify({ public_id: asset.id, resource_type: asset.resourceType }),
      });
      if (!res.ok) throw new Error("Failed to delete asset from Cloudinary.");
      toast.success("Asset deleted successfully.");
      setAssets((prev) => prev.filter((item) => item.id !== asset.id));
      return true;
    } catch (err) {
      toast.error(errorMessage(err, "Deletion failed."));
      return false;
    }
  }, []);

  const createFolder = useCallback(
    async (rawName: string): Promise<boolean> => {
      const name = sanitizeFolderName(rawName);
      if (!name) {
        toast.error("Please enter a valid folder name.");
        return false;
      }
      if (folders.includes(name)) {
        toast.error("A folder with this name already exists.");
        return false;
      }
      try {
        const res = await fetch("/api/media", {
          method: "POST",
          headers: jsonHeaders,
          body: JSON.stringify({ action: "create_folder", folderName: name }),
        });
        const data: MediaResponse = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create folder.");
        toast.success(`Folder "${name}" created successfully!`);
        setFolders((prev) => (prev.includes(name) ? prev : [...prev, name]));
        setSelectedFolder(name);
        void refresh();
        return true;
      } catch (err) {
        toast.error(errorMessage(err, "Failed to create folder."));
        return false;
      }
    },
    [folders, refresh]
  );

  const deleteFolder = useCallback(
    async (name: string): Promise<boolean> => {
      try {
        const res = await fetch("/api/media", {
          method: "DELETE",
          headers: jsonHeaders,
          body: JSON.stringify({ action: "delete_folder", folderName: name }),
        });
        const data: MediaResponse = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to delete folder.");
        toast.success(`Folder "${name}" deleted!`);
        setFolders((prev) => prev.filter((folder) => folder !== name));
        setSelectedFolder("all");
        void refresh();
        return true;
      } catch (err) {
        toast.error(errorMessage(err, "Failed to delete folder."));
        return false;
      }
    },
    [refresh]
  );

  return {
    assets,
    folders,
    stats,
    isLoading,
    selectedFolder,
    setSelectedFolder,
    selectedType,
    setSelectedType,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    copiedId,
    refresh,
    copyUrl,
    deleteAsset,
    createFolder,
    deleteFolder,
  };
}

export type MediaLibraryState = ReturnType<typeof useMediaLibrary>;
