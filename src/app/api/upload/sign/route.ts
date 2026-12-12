import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/lib/jwt";
import { createSignedUploadParams, isCloudinaryConfigured } from "@/features/media/services/cloudinary.service";

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        if (!isCloudinaryConfigured()) {
            return NextResponse.json({ error: "Cloudinary configuration missing in server environment." }, { status: 500 });
        }

        let subfolder = "";
        try {
            const body = await req.json();
            if (body && typeof body.folder === "string") {
                subfolder = body.folder;
            }
        } catch {
            // Optional request body
        }

        return NextResponse.json(createSignedUploadParams(subfolder));
    } catch (error) {
        console.error("Cloudinary sign error:", error);
        return NextResponse.json({ error: "Failed to generate upload signature." }, { status: 500 });
    }
}
