import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { serverConfig } from "@/lib/config";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized: Active admin session required." }, { status: 401 });
        }

        const { apiKey, apiSecret, cloudName, rootFolder } = serverConfig.cloudinary;

        if (!apiKey || !apiSecret || !cloudName) {
            return NextResponse.json({ error: "Cloudinary configuration missing in server environment." }, { status: 500 });
        }

        let subfolder = "";
        try {
            const body = await req.json();
            if (body && typeof body.folder === "string" && body.folder.trim()) {
                subfolder = body.folder
                    .trim()
                    .replace(/\\/g, "/")
                    .replace(/[^a-zA-Z0-9_\-\/]/g, "")
                    .split("/")
                    .filter((segment: string) => segment.length > 0 && segment !== ".." && segment !== ".")
                    .join("/");
            }
        } catch {
            // Body is optional
        }

        // Strictly enforce root folder "portfolio-page"
        const targetFolder = subfolder ? `${rootFolder}/${subfolder}` : rootFolder;

        const timestamp = Math.round(new Date().getTime() / 1000);

        // Cloudinary signature formula: sort alphabetically, join key=val&, append apiSecret, SHA-1
        const paramsToSign: Record<string, string | number> = {
            folder: targetFolder,
            timestamp,
        };

        const sortedKeys = Object.keys(paramsToSign).sort();
        const serializedParams = sortedKeys.map((k) => `${k}=${paramsToSign[k]}`).join("&");

        const signature = crypto
            .createHash("sha1")
            .update(serializedParams + apiSecret)
            .digest("hex");

        return NextResponse.json({
            signature,
            timestamp,
            cloudName,
            apiKey,
            folder: targetFolder,
        });
    } catch (error) {
        console.error("Cloudinary sign error:", error);
        return NextResponse.json({ error: "Failed to generate upload signature." }, { status: 500 });
    }
}
