import crypto from "node:crypto";
import dns from "node:dns";
import { v2 as cloudinary } from "cloudinary";
import { envConfig } from "@/lib/envConfig";
import { sanitizeFilename, sanitizeSubfolder } from "../utils/media-formatters";
import type { MediaAsset, MediaStats } from "../types";

dns.setDefaultResultOrder("ipv4first");

cloudinary.config({
    cloud_name: envConfig.cloudinary.cloudName,
    api_key: envConfig.cloudinary.apiKey,
    api_secret: envConfig.cloudinary.apiSecret,
    secure: true,
});

interface CloudinaryResource {
    public_id: string;
    secure_url: string;
    format: string;
    resource_type: "image" | "raw" | "video";
    bytes: number;
    width?: number | null;
    height?: number | null;
    created_at: string;
}

const PROTECTED_FOLDERS = ["about", "projects", "resume"];

export function isCloudinaryConfigured(): boolean {
    const { apiKey, apiSecret, cloudName } = envConfig.cloudinary;
    return Boolean(apiKey && apiSecret && cloudName);
}

export async function listMediaInventory(options: { folder: string; type: string; search: string }): Promise<{
    folders: string[];
    rootFolder: string;
    assets: MediaAsset[];
    stats: MediaStats;
}> {
    const { rootFolder } = envConfig.cloudinary;
    const selectedFolder = options.folder || "all";
    const selectedType = options.type || "all";
    const searchQuery = options.search.trim().toLowerCase();

    let subfolders: string[] = [];
    try {
        const foldersRes = await cloudinary.api.sub_folders(rootFolder);
        subfolders = foldersRes.folders.map((f: { name: string }) => f.name);
    } catch {
        subfolders = [...PROTECTED_FOLDERS];
    }

    const prefix = selectedFolder !== "all" ? `${rootFolder}/${selectedFolder}` : rootFolder;

    const [imagesRes, rawRes] = await Promise.allSettled([
        cloudinary.api.resources({ type: "upload", resource_type: "image", prefix, max_results: 100 }),
        cloudinary.api.resources({ type: "upload", resource_type: "raw", prefix, max_results: 100 }),
    ]);

    let allResources: CloudinaryResource[] = [];
    if (imagesRes.status === "fulfilled" && imagesRes.value?.resources) {
        allResources = allResources.concat(imagesRes.value.resources as CloudinaryResource[]);
    }
    if (rawRes.status === "fulfilled" && rawRes.value?.resources) {
        allResources = allResources.concat(rawRes.value.resources as CloudinaryResource[]);
    }

    const allAssets: MediaAsset[] = allResources.map((item) => {
        const parts = item.public_id.split("/");
        const filename = parts.pop() || item.public_id;
        const folderPath = parts.slice(1).join("/") || "root";

        const isPdf =
            item.format?.toLowerCase() === "pdf" ||
            item.public_id.toLowerCase().endsWith(".pdf") ||
            item.secure_url?.toLowerCase().endsWith(".pdf") ||
            item.resource_type === "raw";

        const format = isPdf ? "pdf" : (item.format || "file").toLowerCase();

        return {
            id: item.public_id,
            url: item.secure_url,
            format,
            resourceType: item.resource_type || (isPdf ? "raw" : "image"),
            bytes: item.bytes || 0,
            width: item.width ?? null,
            height: item.height ?? null,
            createdAt: item.created_at,
            folder: folderPath,
            filename,
            isPdf,
        };
    });

    allAssets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const stats: MediaStats = {
        total: allAssets.length,
        images: allAssets.filter((a) => !a.isPdf).length,
        docs: allAssets.filter((a) => a.isPdf).length,
        storage: allAssets.reduce((sum, item) => sum + (item.bytes || 0), 0),
    };

    let filteredAssets = allAssets;
    if (selectedType === "image") {
        filteredAssets = filteredAssets.filter((a) => !a.isPdf);
    } else if (selectedType === "raw" || selectedType === "pdf") {
        filteredAssets = filteredAssets.filter((a) => a.isPdf);
    }

    if (searchQuery) {
        filteredAssets = filteredAssets.filter(
            (a) =>
                a.filename.toLowerCase().includes(searchQuery) || a.format.toLowerCase().includes(searchQuery) || a.folder.toLowerCase().includes(searchQuery)
        );
    }

    return {
        folders: ["all", ...subfolders],
        rootFolder,
        assets: filteredAssets,
        stats,
    };
}

export async function createMediaFolder(folderName: string) {
    const sanitized = folderName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

    if (!sanitized) {
        throw new Error("Folder name is required and must contain alphanumeric characters.");
    }

    const { rootFolder } = envConfig.cloudinary;
    const result = await cloudinary.api.create_folder(`${rootFolder}/${sanitized}`);
    return { folder: sanitized, result };
}

export async function deleteMediaFolder(folderName: string) {
    const targetFolder = folderName.trim().toLowerCase();
    if (!targetFolder || targetFolder === "all" || targetFolder === "root") {
        throw new Error("Cannot delete root folder.");
    }
    if (PROTECTED_FOLDERS.includes(targetFolder)) {
        throw new Error(`Cannot delete protected system folder '${targetFolder}'.`);
    }

    const { rootFolder } = envConfig.cloudinary;
    const result = await cloudinary.api.delete_folder(`${rootFolder}/${targetFolder}`);
    return { folder: targetFolder, result };
}

export async function deleteMediaAsset(publicId: string, resourceType: "image" | "raw" | "video" = "image") {
    return cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
}

export async function uploadMediaBuffer(options: { buffer: Buffer; subfolder?: string; rawFilename?: string }) {
    const { rootFolder } = envConfig.cloudinary;
    const cleanedSubfolder = options.subfolder ? sanitizeSubfolder(options.subfolder) : "";
    const targetFolder = cleanedSubfolder ? `${rootFolder}/${cleanedSubfolder}` : rootFolder;

    let publicId: string | undefined;
    if (options.rawFilename) {
        const cleaned = sanitizeFilename(options.rawFilename.replace(/\.[^/.]+$/, ""));
        if (cleaned) publicId = cleaned;
    }

    return new Promise<{
        secure_url: string;
        public_id: string;
        width?: number;
        height?: number;
    }>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: targetFolder,
                public_id: publicId,
                resource_type: "auto",
                overwrite: true,
                invalidate: true,
                timeout: 45000,
            },
            (error, result) => {
                if (error) reject(error);
                else if (result) {
                    resolve({
                        secure_url: result.secure_url,
                        public_id: result.public_id,
                        width: result.width,
                        height: result.height,
                    });
                } else {
                    reject(new Error("Cloudinary returned an empty response."));
                }
            }
        );

        uploadStream.end(options.buffer);
    });
}

export function createSignedUploadParams(subfolder?: string) {
    const { apiKey, apiSecret, cloudName, rootFolder } = envConfig.cloudinary;
    const cleanedSubfolder = subfolder ? sanitizeSubfolder(subfolder) : "";
    const targetFolder = cleanedSubfolder ? `${rootFolder}/${cleanedSubfolder}` : rootFolder;
    const timestamp = Math.round(Date.now() / 1000);

    const paramsToSign: Record<string, string | number> = {
        folder: targetFolder,
        timestamp,
    };

    const serializedParams = Object.keys(paramsToSign)
        .sort()
        .map((k) => `${k}=${paramsToSign[k]}`)
        .join("&");

    const signature = crypto
        .createHash("sha1")
        .update(serializedParams + apiSecret)
        .digest("hex");

    return {
        signature,
        timestamp,
        cloudName,
        apiKey,
        folder: targetFolder,
    };
}
