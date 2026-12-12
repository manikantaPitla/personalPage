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

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        const { apiKey, apiSecret, cloudName, rootFolder } = envConfig.cloudinary;

        if (!apiKey || !apiSecret || !cloudName) {
            return NextResponse.json({ error: "Cloudinary configuration is missing in the server environment." }, { status: 500 });
        }

        const formData = await req.formData();
        const file = formData.get("file");
        const subfolder = formData.get("subfolder")?.toString()?.trim() || "";
        const rawFilename = formData.get("filename")?.toString()?.trim() || (file instanceof File ? file.name : "");

        if (!file || !(file instanceof Blob)) {
            return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
        }

        // MIME type allowlist
        const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "application/pdf"];
        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB max

        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            return NextResponse.json(
                {
                    error: "Unsupported file type. Allowed formats: JPG, PNG, WEBP, GIF, SVG, and PDF documents.",
                },
                { status: 400 }
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ error: "File exceeds the maximum allowed size limit of 10MB." }, { status: 400 });
        }

        // Strict subfolder sanitization: block path traversal (../)
        const sanitizedSubfolder = subfolder
            .replace(/\\/g, "/")
            .replace(/[^a-zA-Z0-9_\-\/]/g, "")
            .split("/")
            .filter((segment) => segment.length > 0 && segment !== ".." && segment !== ".")
            .join("/");

        const targetFolder = sanitizedSubfolder ? `${rootFolder}/${sanitizedSubfolder}` : rootFolder;

        // Clean sanitized public ID: lowercase, hyphenated, no random garbage
        // e.g., "Manikanta Pitla Resume.pdf" -> "manikanta-pitla-resume"
        let sanitizedPublicId: string | undefined = undefined;
        if (rawFilename) {
            const baseName = rawFilename.replace(/\.[^/.]+$/, "");
            const cleaned = baseName
                .toLowerCase()
                .trim()
                .replace(/[\s_]+/g, "-")
                .replace(/[^a-z0-9-]/g, "")
                .replace(/-+/g, "-")
                .replace(/^-|-$/g, "");
            if (cleaned) {
                sanitizedPublicId = cleaned;
            }
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Stream upload directly to Cloudinary using official SDK
        const uploadResult = await new Promise<{
            secure_url: string;
            public_id: string;
            width?: number;
            height?: number;
        }>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: targetFolder,
                    public_id: sanitizedPublicId,
                    resource_type: "auto",
                    overwrite: true,
                    invalidate: true,
                    timeout: 45000, // 45s server-side timeout
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else if (result) {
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

            uploadStream.end(buffer);
        });

        return NextResponse.json({
            url: uploadResult.secure_url,
            publicId: uploadResult.public_id,
            width: uploadResult.width,
            height: uploadResult.height,
        });
    } catch (error: unknown) {
        const err = error as {
            code?: string;
            name?: string;
            message?: string;
            http_code?: number;
        };

        console.error("Cloudinary upload failed:", err);

        // Differentiate network / DNS / timeout failures from standard errors
        const isNetworkOrTimeout =
            err.code === "ENOTFOUND" ||
            err.code === "ETIMEDOUT" ||
            err.code === "ECONNRESET" ||
            err.code === "ECONNABORTED" ||
            err.code === "UND_ERR_CONNECT_TIMEOUT" ||
            err.code === "EAI_AGAIN" ||
            err.name === "TimeoutError" ||
            err.message?.toLowerCase().includes("timeout") ||
            err.message?.toLowerCase().includes("connect") ||
            err.message?.toLowerCase().includes("socket") ||
            err.message?.toLowerCase().includes("econnreset");

        if (isNetworkOrTimeout) {
            return NextResponse.json(
                {
                    error: "Cloudinary connection timed out. Please check your internet connection and try again.",
                    isNetworkError: true,
                },
                { status: 504 }
            );
        }

        if (err.http_code) {
            return NextResponse.json({ error: err.message || `Cloudinary rejected the upload (${err.http_code}).` }, { status: err.http_code });
        }

        return NextResponse.json(
            {
                error: err.message || "Upload failed. Please check your network connection or try again later.",
            },
            { status: 500 }
        );
    }
}
