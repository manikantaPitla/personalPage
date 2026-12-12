import type { MediaAsset } from "../types";

export function formatBytes(bytes: number, decimals = 1): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatAssetDate(dateStr: string): string {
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

export function sanitizeFilename(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/[\s_]+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export function sanitizeSubfolder(subfolder: string): string {
    return subfolder
        .replace(/\\/g, "/")
        .replace(/[^a-zA-Z0-9_\-\/]/g, "")
        .split("/")
        .filter((segment) => segment.length > 0 && segment !== ".." && segment !== ".")
        .join("/");
}

export function isPdfAsset(asset: MediaAsset): boolean {
    return asset.isPdf || asset.format?.toLowerCase() === "pdf" || asset.url.toLowerCase().endsWith(".pdf") || asset.filename.toLowerCase().endsWith(".pdf");
}

export function getAssetThumbnailUrl(asset: MediaAsset): string | null {
    if (isPdfAsset(asset)) {
        if (asset.url.includes("/image/upload/")) {
            return asset.url.replace(/\.pdf$/i, ".jpg");
        }
        return null;
    }
    return asset.url;
}
