import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { envConfig } from "@/lib/envConfig";
import dns from "node:dns";
import { v2 as cloudinary } from "cloudinary";

// Force IPv4 resolution first to prevent NAT64 / IPv6 hang & ECONNRESET on dual-stack networks
dns.setDefaultResultOrder("ipv4first");

// Initialize Cloudinary with server configuration
cloudinary.config({
    cloud_name: envConfig.cloudinary.cloudName,
    api_key: envConfig.cloudinary.apiKey,
    api_secret: envConfig.cloudinary.apiSecret,
    secure: true,
});

export const runtime = "nodejs";

export interface MediaAsset {
    id: string; // public_id
    url: string; // secure_url
    format: string;
    resourceType: "image" | "raw" | "video"; // Cloudinary storage resource_type
    bytes: number;
    width?: number | null;
    height?: number | null;
    createdAt: string;
    folder: string;
    filename: string;
    isPdf: boolean;
}

interface CloudinaryResource {
    public_id: string;
    secure_url: string;
    format?: string;
    resource_type?: "image" | "raw" | "video";
    bytes?: number;
    width?: number | null;
    height?: number | null;
    created_at: string;
}

export async function GET(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        const { apiKey, apiSecret, cloudName, rootFolder } = envConfig.cloudinary;
        if (!apiKey || !apiSecret || !cloudName) {
            return NextResponse.json(
                {
                    configured: false,
                    error: "Cloudinary configuration is missing in the server environment.",
                    folders: [],
                    assets: [],
                    totalCount: 0,
                    stats: {},
                },
                { status: 200 }
            );
        }

        const { searchParams } = new URL(req.url);
        const selectedFolder = searchParams.get("folder") || "all";
        const selectedType = searchParams.get("type") || "all"; // 'all' | 'image' | 'raw'
        const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();

        // 1. Fetch available subfolders inside rootFolder ('portfolio-page')
        let subfolders: string[] = [];
        try {
            const foldersRes = await cloudinary.api.sub_folders(rootFolder);
            subfolders = foldersRes.folders.map((f: { name: string }) => f.name);
        } catch {
            // Fallback default folders if subfolders API returns empty
            subfolders = ["about", "projects", "resume"];
        }

        // 2. Determine prefix to query
        let prefix: string = rootFolder;
        if (selectedFolder !== "all") {
            prefix = `${rootFolder}/${selectedFolder}`;
        }

        // 3. Query Cloudinary assets (Always query both Images and Raw files to ensure complete inventory)
        const [imagesRes, rawRes] = await Promise.allSettled([
            cloudinary.api.resources({
                type: "upload",
                resource_type: "image",
                prefix,
                max_results: 100,
            }),
            cloudinary.api.resources({
                type: "upload",
                resource_type: "raw",
                prefix,
                max_results: 100,
            }),
        ]);

        let allResources: CloudinaryResource[] = [];
        if (imagesRes.status === "fulfilled" && imagesRes.value?.resources) {
            allResources = allResources.concat(imagesRes.value.resources as CloudinaryResource[]);
        }
        if (rawRes.status === "fulfilled" && rawRes.value?.resources) {
            allResources = allResources.concat(rawRes.value.resources as CloudinaryResource[]);
        }

        // 4. Transform and map assets with accurate PDF vs Image classification
        const allAssets: MediaAsset[] = allResources.map((item) => {
            const publicId = item.public_id;
            const parts = publicId.split("/");
            const filename = parts.pop() || publicId;
            const folderPath = parts.slice(1).join("/") || "root"; // skip 'portfolio-page' root

            const isPdf =
                item.format?.toLowerCase() === "pdf" ||
                publicId.toLowerCase().endsWith(".pdf") ||
                item.secure_url?.toLowerCase().endsWith(".pdf") ||
                item.resource_type === "raw";

            const format = isPdf ? "pdf" : (item.format || "file").toLowerCase();

            return {
                id: item.public_id,
                url: item.secure_url,
                format,
                resourceType: item.resource_type || (isPdf ? "raw" : "image"),
                bytes: item.bytes || 0,
                width: item.width || null,
                height: item.height || null,
                createdAt: item.created_at,
                folder: folderPath,
                filename,
                isPdf,
            };
        });

        // Sort newest first
        allAssets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        // Compute stats across all assets in this folder scope BEFORE type/search filtering
        const stats = {
            total: allAssets.length,
            images: allAssets.filter((a) => !a.isPdf).length,
            docs: allAssets.filter((a) => a.isPdf).length,
            storage: allAssets.reduce((sum, item) => sum + (item.bytes || 0), 0),
        };

        // 5. Apply Type Filter
        let filteredAssets = allAssets;
        if (selectedType === "image") {
            filteredAssets = filteredAssets.filter((a) => !a.isPdf);
        } else if (selectedType === "raw" || selectedType === "pdf") {
            filteredAssets = filteredAssets.filter((a) => a.isPdf);
        }

        // 6. Apply Search Query Filter
        if (searchQuery) {
            filteredAssets = filteredAssets.filter(
                (a) =>
                    a.filename.toLowerCase().includes(searchQuery) ||
                    a.format.toLowerCase().includes(searchQuery) ||
                    a.folder.toLowerCase().includes(searchQuery)
            );
        }

        return NextResponse.json({
            configured: true,
            folders: ["all", ...subfolders],
            rootFolder,
            assets: filteredAssets,
            totalCount: filteredAssets.length,
            stats,
        });
    } catch (error: unknown) {
        console.error("[CMS Media API] Error listing assets:", error);
        const message = error instanceof Error ? error.message : "Failed to fetch assets from Cloudinary.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        const body = await req.json();
        const { action, folderName } = body;

        if (action === "create_folder") {
            const sanitized = (folderName || "")
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9_-]/g, "-")
                .replace(/-+/g, "-")
                .replace(/^-|-$/g, "");

            if (!sanitized) {
                return NextResponse.json({ error: "Folder name is required and must contain alphanumeric characters." }, { status: 400 });
            }

            const { rootFolder } = envConfig.cloudinary;
            const targetPath = `${rootFolder}/${sanitized}`;
            const res = await cloudinary.api.create_folder(targetPath);

            return NextResponse.json({
                success: true,
                folder: sanitized,
                result: res,
            });
        }

        return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
    } catch (error: unknown) {
        console.error("[CMS Media API] Error creating folder:", error);
        const message = error instanceof Error ? error.message : "Failed to create folder in Cloudinary.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        const body = await req.json();
        const { action, folderName, public_id, resource_type } = body;

        // Handle Folder Deletion
        if (action === "delete_folder" || folderName) {
            const targetFolder = (folderName || "").trim().toLowerCase();
            if (!targetFolder || targetFolder === "all" || targetFolder === "root") {
                return NextResponse.json({ error: "Cannot delete root folder." }, { status: 400 });
            }

            // Protect system default folders
            const protectedFolders = ["about", "projects", "resume"];
            if (protectedFolders.includes(targetFolder)) {
                return NextResponse.json({ error: `Cannot delete protected system folder '${targetFolder}'.` }, { status: 400 });
            }

            const { rootFolder } = envConfig.cloudinary;
            const targetPath = `${rootFolder}/${targetFolder}`;

            try {
                const res = await cloudinary.api.delete_folder(targetPath);
                return NextResponse.json({
                    success: true,
                    folder: targetFolder,
                    result: res,
                });
            } catch (err: unknown) {
                const errObj = err as {
                    message?: string;
                    error?: { message?: string };
                    http_code?: number;
                };
                const errMsg = errObj?.message || errObj?.error?.message || "";
                if (errMsg.toLowerCase().includes("not empty") || errObj?.http_code === 400) {
                    return NextResponse.json(
                        {
                            error: `Folder '${targetFolder}' is not empty. Please delete all assets inside it first before deleting the folder.`,
                        },
                        { status: 400 }
                    );
                }
                throw err;
            }
        }

        // Handle Asset Deletion
        if (!public_id) {
            return NextResponse.json({ error: "Missing required parameter: public_id" }, { status: 400 });
        }

        const result = await cloudinary.uploader.destroy(public_id, {
            resource_type: resource_type || "image",
            invalidate: true,
        });

        return NextResponse.json({
            success: true,
            result,
            deletedId: public_id,
        });
    } catch (error: unknown) {
        console.error("[CMS Media API] Error deleting asset or folder:", error);
        const message = error instanceof Error ? error.message : "Failed to delete from Cloudinary.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
