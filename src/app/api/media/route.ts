import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { serverConfig } from "@/lib/config";
import dns from "node:dns";
import { v2 as cloudinary } from "cloudinary";

// Force IPv4 resolution first to prevent NAT64 / IPv6 hang & ECONNRESET on dual-stack networks
dns.setDefaultResultOrder("ipv4first");

// Initialize Cloudinary with server configuration
cloudinary.config({
  cloud_name: serverConfig.cloudinary.cloudName,
  api_key: serverConfig.cloudinary.apiKey,
  api_secret: serverConfig.cloudinary.apiSecret,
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

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized: Active admin session required." },
        { status: 401 }
      );
    }

    const { apiKey, apiSecret, cloudName, rootFolder } = serverConfig.cloudinary;
    if (!apiKey || !apiSecret || !cloudName) {
      return NextResponse.json(
        { error: "Cloudinary configuration is missing in the server environment." },
        { status: 500 }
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

    let allResources: any[] = [];
    if (imagesRes.status === "fulfilled" && imagesRes.value?.resources) {
      allResources = allResources.concat(imagesRes.value.resources);
    }
    if (rawRes.status === "fulfilled" && rawRes.value?.resources) {
      allResources = allResources.concat(rawRes.value.resources);
    }

    // 4. Transform and map assets with accurate PDF vs Image classification
    let allAssets: MediaAsset[] = allResources.map((item) => {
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
      folders: ["all", ...subfolders],
      rootFolder,
      assets: filteredAssets,
      totalCount: filteredAssets.length,
      stats,
    });
  } catch (error: any) {
    console.error("[CMS Media API] Error listing assets:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch assets from Cloudinary." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized: Active admin session required." },
        { status: 401 }
      );
    }

    const { public_id, resource_type } = await req.json();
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
  } catch (error: any) {
    console.error("[CMS Media API] Error deleting asset:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete asset from Cloudinary." },
      { status: 500 }
    );
  }
}
