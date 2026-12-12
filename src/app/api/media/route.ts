import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/lib/jwt";
import {
    createMediaFolder,
    deleteMediaAsset,
    deleteMediaFolder,
    isCloudinaryConfigured,
    listMediaInventory,
} from "@/features/media/services/cloudinary.service";
import type { MediaAsset } from "@/features/media/types";

export type { MediaAsset };
export const runtime = "nodejs";

export async function GET(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        if (!isCloudinaryConfigured()) {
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
        const inventory = await listMediaInventory({
            folder: searchParams.get("folder") || "all",
            type: searchParams.get("type") || "all",
            search: searchParams.get("search") || "",
        });

        return NextResponse.json({
            configured: true,
            folders: inventory.folders,
            rootFolder: inventory.rootFolder,
            assets: inventory.assets,
            totalCount: inventory.assets.length,
            stats: inventory.stats,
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
        if (body.action === "create_folder") {
            const { folder, result } = await createMediaFolder(body.folderName || "");
            return NextResponse.json({ success: true, folder, result });
        }

        return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
    } catch (error: unknown) {
        console.error("[CMS Media API] Error creating folder:", error);
        const message = error instanceof Error ? error.message : "Failed to create folder in Cloudinary.";
        const status = message.includes("Folder name is required") ? 400 : 500;
        return NextResponse.json({ error: message }, { status });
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

        if (action === "delete_folder" || folderName) {
            const targetFolder = (folderName || "").trim().toLowerCase();
            try {
                const { folder, result } = await deleteMediaFolder(targetFolder);
                return NextResponse.json({ success: true, folder, result });
            } catch (err: unknown) {
                const errObj = err as { message?: string; error?: { message?: string }; http_code?: number };
                const errMsg = errObj?.message || errObj?.error?.message || "";
                if (errMsg.toLowerCase().includes("not empty") || errObj?.http_code === 400) {
                    return NextResponse.json(
                        {
                            error: `Folder '${targetFolder}' is not empty. Please delete all assets inside it first before deleting the folder.`,
                        },
                        { status: 400 }
                    );
                }
                if (errMsg.includes("Cannot delete")) {
                    return NextResponse.json({ error: errMsg }, { status: 400 });
                }
                throw err;
            }
        }

        if (!public_id) {
            return NextResponse.json({ error: "Missing required parameter: public_id" }, { status: 400 });
        }

        const result = await deleteMediaAsset(public_id, resource_type || "image");
        return NextResponse.json({ success: true, result, deletedId: public_id });
    } catch (error: unknown) {
        console.error("[CMS Media API] Error deleting asset or folder:", error);
        const message = error instanceof Error ? error.message : "Failed to delete from Cloudinary.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
