import Image from "next/image";
import { FileText } from "lucide-react";
import { assetFileName, type AssetKind } from "@/components/cms/asset/asset-kinds";
import { cn } from "@/lib/utils";

export type AssetAspect = "square" | "video" | "auto";

interface AssetPreviewProps {
  kind: AssetKind;
  url: string;
  label: string;
  aspect: AssetAspect;
}

const IMAGE_FRAME: Record<AssetAspect, string> = {
  square: "aspect-square w-40",
  video: "aspect-video w-full max-w-xs",
  auto: "h-40 w-full",
};

/** Thumbnail for an image, or a file tile for a PDF. */
export default function AssetPreview({ kind, url, label, aspect }: AssetPreviewProps) {
  if (kind === "pdf") {
    return (
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
          <FileText size={18} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-foreground">
            {assetFileName(url, "Document.pdf")}
          </p>
          <p className="text-xs text-text-muted">
            {url.startsWith("http") ? "Hosted on Cloudinary" : "Static file"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border-custom bg-background",
        IMAGE_FRAME[aspect]
      )}
    >
      <Image
        src={url}
        alt={label}
        fill
        unoptimized
        sizes="320px"
        className={aspect === "auto" ? "object-contain" : "object-cover"}
      />
    </div>
  );
}
