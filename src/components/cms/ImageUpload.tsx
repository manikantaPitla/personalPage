"use client";

import AssetField from "@/components/cms/asset/AssetField";

interface ImageUploadProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  subfolder?: string;
  aspectRatio?: "square" | "video" | "auto";
  className?: string;
}

/** Image picker for CMS forms. See AssetField for the shared upload behavior. */
export default function ImageUpload({
  label,
  value,
  onChange,
  subfolder = "media",
  aspectRatio = "auto",
  className,
}: ImageUploadProps) {
  return (
    <AssetField
      kind="image"
      label={label}
      value={value}
      onChange={onChange}
      subfolder={subfolder}
      aspectRatio={aspectRatio}
      className={className}
    />
  );
}
