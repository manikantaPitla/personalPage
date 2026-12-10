"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ASSET_KINDS, MAX_UPLOAD_BYTES, type AssetKind } from "@/components/cms/asset/asset-kinds";

interface UploadResponse {
  url?: string;
  error?: string;
}

interface Options {
  kind: AssetKind;
  subfolder: string;
  onUploaded: (url: string) => void;
}

/** Uploads one file to /api/upload with validation, a 60s timeout and clear offline/timeout errors. */
export function useSingleAssetUpload({ kind, subfolder, onUploaded }: Options) {
  const config = ASSET_KINDS[kind];
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fail = (message: string, description?: string) => {
    setError(message);
    toast.error(message, description ? { description } : undefined);
  };

  const upload = async (file: File) => {
    if (!config.isValid(file)) return fail(config.invalidMessage);
    if (file.size > MAX_UPLOAD_BYTES) return fail("File size exceeds the 10 MB limit.");
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return fail("No internet connection", "Reconnect and try again.");
    }

    setIsUploading(true);
    setError(null);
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
      const body: UploadResponse = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Upload failed with status ${res.status}`);
      if (!body.url) throw new Error("The server did not return a file URL.");

      onUploaded(body.url);
      toast.success(`${config.noun[0].toUpperCase()}${config.noun.slice(1)} uploaded`);
    } catch (err: unknown) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      const timedOut = err instanceof DOMException && err.name === "TimeoutError";
      const message = err instanceof Error ? err.message : "Upload failed.";

      if (offline) fail("Upload failed: no internet connection", "Check your network and retry.");
      else if (timedOut || message.toLowerCase().includes("timeout")) {
        fail("Upload timed out", "It took longer than 60 seconds. Check your connection.");
      } else fail("Upload failed", message);
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading, error };
}
