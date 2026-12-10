"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import FormField from "@/components/cms/FormField";
import { cleanFilenameInput, formatBytes } from "@/components/cms/media/asset-utils";
import { useAssetUpload } from "@/components/cms/media/useAssetUpload";
import Button from "@/components/cms/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { cn } from "@/lib/utils";

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: string[];
  defaultFolder: string;
  onUploaded: () => void;
}

export default function UploadDialog({
  open,
  onOpenChange,
  folders,
  defaultFolder,
  onUploaded,
}: UploadDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState(defaultFolder);
  const [isDragging, setIsDragging] = useState(false);
  const upload = useAssetUpload(onUploaded);

  const folderOptions = folders
    .filter((name) => name !== "all")
    .map((name) => ({ value: name, label: name }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await upload.submit(folder)) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Upload file</DialogTitle>
          <DialogDescription className="text-xs text-text-muted">
            Images and PDFs, up to 10 MB.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            as="select"
            label="Folder"
            value={folder}
            options={folderOptions}
            onChange={(e) => setFolder(e.target.value)}
          />

          <input
            ref={inputRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(e) => upload.selectFile(e.target.files?.[0] ?? null)}
          />
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              upload.selectFile(e.dataTransfer.files?.[0] ?? null);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center transition-colors",
              isDragging
                ? "border-accent bg-accent-soft"
                : "border-border-custom bg-surface-elevated/40"
            )}
          >
            <UploadCloud size={20} className="text-accent" />
            {upload.file ? (
              <>
                <p className="max-w-full truncate text-[13px] font-medium text-foreground">
                  {upload.file.name}
                </p>
                <p className="text-xs text-text-muted">{formatBytes(upload.file.size)}</p>
              </>
            ) : (
              <p className="text-[13px] text-text-muted">Drop a file here, or click to browse</p>
            )}
          </div>

          {upload.file && (
            <FormField
              label="File name"
              hint="Lowercase letters, numbers and hyphens. The extension is added for you."
              value={upload.customFilename}
              onChange={(e) => upload.setCustomFilename(cleanFilenameInput(e.target.value))}
            />
          )}

          <div className="flex justify-end gap-2">
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="primary"
              loading={upload.isUploading}
              disabled={!upload.file}
            >
              Upload
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
