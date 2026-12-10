"use client";

import { useState } from "react";
import { toast } from "sonner";
import { errorMessage, fileBaseName, sanitizeFilename } from "@/components/cms/media/asset-utils";

interface UploadResponse {
  error?: string;
}

/** State and submit logic for the upload dialog. */
export function useAssetUpload(onUploaded: () => void) {
  const [file, setFile] = useState<File | null>(null);
  const [customFilename, setCustomFilename] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const selectFile = (next: File | null) => {
    setFile(next);
    setCustomFilename(next ? sanitizeFilename(fileBaseName(next.name)) : "");
  };

  const reset = () => selectFile(null);

  /** Final name sent to the server: the typed name, or the file's own name as a fallback. */
  const finalName = file
    ? sanitizeFilename(customFilename) || sanitizeFilename(fileBaseName(file.name))
    : "";

  const submit = async (folder: string): Promise<boolean> => {
    if (!file) {
      toast.error("Please select a file to upload.");
      return false;
    }
    if (!finalName) {
      toast.error("Please provide a valid file name.");
      return false;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("subfolder", folder);
      formData.append("filename", finalName);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data: UploadResponse = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");

      toast.success("File uploaded to Cloudinary successfully!");
      reset();
      onUploaded();
      return true;
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed."));
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    file,
    customFilename,
    setCustomFilename,
    finalName,
    isUploading,
    selectFile,
    reset,
    submit,
  };
}
