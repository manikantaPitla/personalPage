"use client";

import { useState } from "react";
import { toast } from "sonner";

interface UploadOptions {
    accept: "image" | "pdf";
    subfolder: string;
    successTitle?: string;
    successDescription?: string;
    errorTitle?: string;
    maxBytes?: number;
    onSuccess: (url: string) => void;
}

const DEFAULT_MAX_BYTES = 10 * 1024 * 1024;

export function useCloudinaryUpload({
    accept,
    subfolder,
    successTitle = "Asset updated",
    successDescription = "Uploaded to Cloudinary CDN successfully.",
    errorTitle = "Upload failed",
    maxBytes = DEFAULT_MAX_BYTES,
    onSuccess,
}: UploadOptions) {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const uploadFile = async (file: File) => {
        if (accept === "pdf") {
            if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
                const msg = "Please select a valid PDF document.";
                setUploadError(msg);
                toast.error(msg);
                return;
            }
        } else if (!file.type.startsWith("image/")) {
            const msg = "Please select an image file (PNG, JPG, WEBP, SVG).";
            setUploadError(msg);
            toast.error(msg);
            return;
        }

        if (file.size > maxBytes) {
            const msg = `File size exceeds ${Math.round(maxBytes / (1024 * 1024))}MB limit.`;
            setUploadError(msg);
            toast.error(msg);
            return;
        }

        if (typeof navigator !== "undefined" && !navigator.onLine) {
            const msg = "Your device is currently offline. Please reconnect and try again.";
            setUploadError(msg);
            toast.error("No internet connection", { description: msg });
            return;
        }

        setIsUploading(true);
        setUploadError(null);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("filename", file.name);
            formData.append("subfolder", subfolder);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
                signal: AbortSignal.timeout(60000),
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || `Upload failed with status ${res.status}`);
            }

            const data = await res.json();
            if (!data.url) {
                throw new Error("No asset URL returned from upload server.");
            }

            onSuccess(data.url);
            toast.success(successTitle, { description: successDescription });
        } catch (err: unknown) {
            const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
            const isTimeout = err instanceof DOMException && err.name === "TimeoutError";
            const msg = err instanceof Error ? err.message : "Upload failed.";

            if (isOffline) {
                setUploadError("No internet connection detected.");
                toast.error("Upload failed: No internet connection", {
                    description: "Please check your network and retry.",
                });
            } else if (isTimeout || msg.toLowerCase().includes("timeout")) {
                setUploadError("Upload timed out.");
                toast.error("Upload timed out", {
                    description: "Upload took too long or connection was interrupted.",
                });
            } else {
                setUploadError(msg);
                toast.error(errorTitle, { description: msg });
            }
        } finally {
            setIsUploading(false);
        }
    };

    return { isUploading, uploadError, uploadFile };
}
