"use client";

import { Check, Copy, Eye, Trash2 } from "lucide-react";
import { MediaAssetThumbnail } from "./MediaAssetThumbnail";
import { formatBytes } from "../utils/media-formatters";
import type { MediaAsset } from "../types";

interface MediaAssetGridProps {
    assets: MediaAsset[];
    copiedId: string | null;
    onCopyUrl: (url: string, id: string) => void;
    onInspect: (asset: MediaAsset) => void;
    onDelete: (asset: MediaAsset) => void;
}

export default function MediaAssetGrid({ assets, copiedId, onCopyUrl, onInspect, onDelete }: MediaAssetGridProps) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-3 sm:gap-4">
            {assets.map((asset) => (
                <div
                    key={asset.id}
                    className="group flex flex-col rounded-xl border border-border-custom bg-surface hover:border-accent/50 hover:shadow-md transition-all duration-200 overflow-hidden"
                >
                    <div
                        className="relative aspect-square bg-surface-elevated/40 flex items-center justify-center overflow-hidden cursor-pointer"
                        onClick={() => onInspect(asset)}
                    >
                        <MediaAssetThumbnail asset={asset} />

                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-black/70 text-white backdrop-blur-xs">
                            {asset.format}
                        </span>

                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onCopyUrl(asset.url, asset.id);
                                }}
                                className="w-8 h-8 rounded-lg bg-surface/90 hover:bg-surface text-foreground flex items-center justify-center transition-colors cursor-pointer"
                                title="Copy URL"
                            >
                                {copiedId === asset.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onInspect(asset);
                                }}
                                className="w-8 h-8 rounded-lg bg-surface/90 hover:bg-surface text-foreground flex items-center justify-center transition-colors cursor-pointer"
                                title="Preview"
                            >
                                <Eye size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(asset);
                                }}
                                className="w-8 h-8 rounded-lg bg-surface/90 hover:bg-red-500 hover:text-white text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                                title="Delete"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>

                    <div className="p-2.5 flex flex-col justify-between flex-1 gap-1 border-t border-border-custom bg-surface">
                        <span className="text-xs font-semibold text-foreground truncate group-hover:text-accent transition-colors" title={asset.filename}>
                            {asset.filename}
                        </span>
                        <div className="text-[10px] text-text-muted font-mono">{formatBytes(asset.bytes)}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}
