import type { MediaAsset } from "@/app/api/media/route";

export type AssetTypeFilter = "all" | "image" | "pdf";
export type AssetViewMode = "grid" | "list";

/** Folders the app relies on; they cannot be deleted from the UI. */
export const PROTECTED_FOLDERS: readonly string[] = ["about", "projects", "resume"];

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(Math.max(decimals, 0)))} ${sizes[i]}`;
}

export function formatDate(dateStr: string): string {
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

/** Live version used while typing: same rules, but keeps trailing hyphens. */
export function cleanFilenameInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}

export function sanitizeFolderName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function fileBaseName(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, "");
}

export function fileExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function isAssetPdf(asset: MediaAsset): boolean {
  return (
    asset.isPdf ||
    asset.format?.toLowerCase() === "pdf" ||
    asset.url.toLowerCase().endsWith(".pdf") ||
    asset.filename.toLowerCase().endsWith(".pdf")
  );
}

/** Cloudinary can rasterize PDFs stored in the image bucket; raw PDFs have no thumbnail. */
export function getThumbnailUrl(asset: MediaAsset): string | null {
  if (isAssetPdf(asset)) {
    return asset.url.includes("/image/upload/") ? asset.url.replace(/\.pdf$/i, ".jpg") : null;
  }
  return asset.url;
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
