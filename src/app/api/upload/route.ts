import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/lib/jwt";
import { isCloudinaryConfigured, uploadMediaBuffer } from "@/features/media/services/cloudinary.service";

export const runtime = "nodejs";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "application/pdf"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        if (!isCloudinaryConfigured()) {
            return NextResponse.json({ error: "Cloudinary configuration is missing in the server environment." }, { status: 500 });
        }

        const formData = await req.formData();
        const file = formData.get("file");
        const subfolder = formData.get("subfolder")?.toString()?.trim() || "";
        const rawFilename = formData.get("filename")?.toString()?.trim() || (file instanceof File ? file.name : "");

        if (!file || !(file instanceof Blob)) {
            return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
        }

        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            return NextResponse.json({ error: "Unsupported file type. Allowed formats: JPG, PNG, WEBP, GIF, SVG, and PDF documents." }, { status: 400 });
        }

        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ error: "File exceeds the maximum allowed size limit of 10MB." }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const uploadResult = await uploadMediaBuffer({ buffer, subfolder, rawFilename });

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

        return NextResponse.json({ error: err.message || "Upload failed. Please check your network connection or try again later." }, { status: 500 });
    }
}
