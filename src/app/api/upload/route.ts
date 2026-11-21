import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { serverConfig } from "@/lib/config";
import crypto from "crypto";

export async function POST(req: Request) {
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
        { error: "Cloudinary configuration missing in server environment." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const subfolder = formData.get("subfolder")?.toString()?.trim() || "";

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const targetFolder = subfolder
      ? `${rootFolder}/${subfolder.replace(/^\/+|\/+$/g, "")}`
      : rootFolder;

    const timestamp = Math.round(new Date().getTime() / 1000);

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

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);
    uploadFormData.append("api_key", apiKey);
    uploadFormData.append("timestamp", timestamp.toString());
    uploadFormData.append("signature", signature);
    uploadFormData.append("folder", targetFolder);

    const cldResponse = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: "POST",
      body: uploadFormData,
    });

    if (!cldResponse.ok) {
      const errorText = await cldResponse.text();
      console.error("Cloudinary upload failed:", errorText);
      return NextResponse.json(
        { error: "Cloudinary upload failed: " + errorText },
        { status: 502 }
      );
    }

    const cldData = await cldResponse.json();
    return NextResponse.json({
      url: cldData.secure_url || cldData.url,
      publicId: cldData.public_id,
      width: cldData.width,
      height: cldData.height,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Internal server error during upload." }, { status: 500 });
  }
}
