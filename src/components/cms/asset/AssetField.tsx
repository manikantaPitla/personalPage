"use client";

import { useId, useRef, useState } from "react";
import { ExternalLink, ImageIcon, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ASSET_KINDS, type AssetKind } from "@/components/cms/asset/asset-kinds";
import AssetPreview, { type AssetAspect } from "@/components/cms/asset/AssetPreview";
import AssetSourceMenu from "@/components/cms/asset/AssetSourceMenu";
import { useSingleAssetUpload } from "@/components/cms/asset/useSingleAssetUpload";
import MediaPickerModal from "@/components/cms/MediaPickerModal";
import Button from "@/components/cms/ui/Button";
import { cn } from "@/lib/utils";

export interface AssetFieldProps {
  kind: AssetKind;
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** Cloudinary folder for uploads, and the folder the library opens in. */
  subfolder: string;
  aspectRatio?: AssetAspect;
  /** Folder the library opens in, when different from `subfolder`. */
  libraryFolder?: string;
  className?: string;
}

/** Single-file field: dropzone when empty, preview with replace/remove once filled. */
export default function AssetField({
  kind,
  label,
  value,
  onChange,
  subfolder,
  libraryFolder,
  aspectRatio = "auto",
  className,
}: AssetFieldProps) {
  const config = ASSET_KINDS[kind];
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { upload, isUploading, error } = useSingleAssetUpload({
    kind,
    subfolder,
    onUploaded: onChange,
  });

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) void upload(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  const sourceMenu = (variant: "primary" | "secondary", text: string) => (
    <AssetSourceMenu
      label={text}
      variant={variant}
      isUploading={isUploading}
      onPickFile={() => inputRef.current?.click()}
      onPickLibrary={() => setIsPickerOpen(true)}
    />
  );

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-xs font-medium text-foreground/80">
        {label}
      </label>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={config.accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value ? (
        <div className="space-y-3 rounded-lg border border-border-custom bg-surface-elevated/40 p-3">
          <AssetPreview kind={kind} url={value} label={label} aspect={aspectRatio} />
          <div className="flex flex-wrap items-center gap-2">
            {sourceMenu("secondary", "Replace")}
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-text-muted no-underline hover:bg-foreground/5 hover:text-foreground"
            >
              <ExternalLink size={13} /> Open
            </a>
            <Button
              variant="danger"
              className="ml-auto"
              icon={<Trash2 size={13} />}
              onClick={() => onChange("")}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center transition-colors",
            isDragging
              ? "border-accent bg-accent-soft"
              : "border-border-custom bg-surface-elevated/40"
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
            {kind === "pdf" ? <FileText size={18} /> : <ImageIcon size={18} />}
          </span>
          <div>
            <p className="text-[13px] font-medium text-foreground">
              Drop a {config.noun} here, or pick one
            </p>
            <p className="mt-0.5 text-xs text-text-muted">{config.formats}</p>
          </div>
          {sourceMenu("primary", "Upload")}
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-500">{error}</p>}

      <MediaPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => {
          onChange(url);
          toast.success(
            `${config.noun[0].toUpperCase()}${config.noun.slice(1)} selected from library`
          );
        }}
        accept={config.pickerAccept}
        defaultFolder={libraryFolder ?? subfolder}
        title={`Choose ${label.toLowerCase()} from the library`}
      />
    </div>
  );
}
