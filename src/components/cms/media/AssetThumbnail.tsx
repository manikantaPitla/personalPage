"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";
import { getThumbnailUrl, isAssetPdf } from "@/components/cms/media/asset-utils";

interface AssetThumbnailProps {
  asset: MediaAsset;
  /** "tile" fills a grid card, "mini" fills a small square in the table. */
  size?: "tile" | "mini";
}

/** Image preview with a document-icon fallback when there is no thumbnail or it fails to load. */
export default function AssetThumbnail({ asset, size = "tile" }: AssetThumbnailProps) {
  const [hasError, setHasError] = useState(false);
  const isPdf = isAssetPdf(asset);
  const thumbUrl = getThumbnailUrl(asset);

  if (!thumbUrl || hasError) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 text-center">
        <FileText
          size={size === "tile" ? 36 : 16}
          className={isPdf ? "text-red-500" : "text-text-muted"}
        />
        {size === "tile" && (
          <span className="text-xs font-medium uppercase text-text-muted">{asset.format}</span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={thumbUrl}
      alt={asset.filename}
      fill
      sizes={size === "tile" ? "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw" : "32px"}
      className={isPdf ? "bg-white/5 object-contain p-1.5" : "object-cover"}
      unoptimized={isPdf}
      onError={() => setHasError(true)}
    />
  );
}
