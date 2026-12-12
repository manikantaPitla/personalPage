"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText } from "lucide-react";
import { getAssetThumbnailUrl, isPdfAsset } from "../utils/media-formatters";
import type { MediaAsset } from "../types";

export function MediaAssetThumbnail({ asset }: { asset: MediaAsset }) {
    const [hasError, setHasError] = useState(false);
    const isPdf = isPdfAsset(asset);
    const thumbUrl = getAssetThumbnailUrl(asset);

    if (!thumbUrl || hasError) {
        return (
            <div className="flex flex-col items-center justify-center p-4 text-center">
                <FileText size={40} className={isPdf ? "text-red-500 mb-1" : "text-text-muted mb-1"} />
                <span className="text-[10px] font-mono text-text-muted uppercase font-bold">{asset.format}</span>
            </div>
        );
    }

    return (
        <Image
            src={thumbUrl}
            alt={asset.filename}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
            className={
                isPdf
                    ? "object-contain p-2 group-hover:scale-105 transition-transform duration-300 bg-white/5"
                    : "object-cover group-hover:scale-105 transition-transform duration-300"
            }
            unoptimized={isPdf}
            onError={() => setHasError(true)}
        />
    );
}

export function MediaAssetMiniIcon({ asset }: { asset: MediaAsset }) {
    const [hasError, setHasError] = useState(false);
    const isPdf = isPdfAsset(asset);
    const thumbUrl = getAssetThumbnailUrl(asset);

    if (!thumbUrl || hasError) {
        return <FileText size={16} className={isPdf ? "text-red-500" : "text-text-muted"} />;
    }

    return <Image src={thumbUrl} alt={asset.filename} fill className="object-cover" unoptimized={isPdf} onError={() => setHasError(true)} />;
}
