"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaAsset, MediaAssetType, MediaStats } from "../types";

interface UseMediaAssetsOptions {
    folder: string;
    type: MediaAssetType;
    search: string;
    enabled?: boolean;
    onError?: (message: string) => void;
}

export function useMediaAssets({ folder, type, search, enabled = true, onError }: UseMediaAssetsOptions) {
    const [assets, setAssets] = useState<MediaAsset[]>([]);
    const [folders, setFolders] = useState<string[]>(["all"]);
    const [folderStats, setFolderStats] = useState<MediaStats | null>(null);
    const [isLoading, setIsLoading] = useState(enabled);
    const [isConfigured, setIsConfigured] = useState(true);
    const [reloadTick, setReloadTick] = useState(0);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        onErrorRef.current = onError;
    }, [onError]);

    const reload = () => setReloadTick((n) => n + 1);

    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();
        const params = new URLSearchParams();
        if (folder !== "all") params.set("folder", folder);
        if (type !== "all") params.set("type", type);
        if (search) params.set("search", search);

        Promise.resolve()
            .then(() => {
                setIsLoading(true);
                return fetch(`/api/media?${params.toString()}`, { signal: controller.signal });
            })
            .then(async (res) => {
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
                setAssets(data.assets);
                setFolders(data.folders);
                setFolderStats(data.stats);
            })
            .catch((err: unknown) => {
                if (err instanceof DOMException && err.name === "AbortError") return;
                const msg = err instanceof Error ? err.message : "Failed to fetch Cloudinary assets.";
                onErrorRef.current?.(msg);
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            });

        return () => controller.abort();
    }, [enabled, folder, type, search, reloadTick]);

    return {
        assets,
        setAssets,
        folders,
        setFolders,
        folderStats,
        isLoading,
        isConfigured,
        reload,
    };
}
