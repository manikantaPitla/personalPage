"use client";

import { Check, Copy, ExternalLink, Trash2 } from "lucide-react";
import { MediaAssetMiniIcon } from "./MediaAssetThumbnail";
import { formatAssetDate, formatBytes } from "../utils/media-formatters";
import type { MediaAsset } from "../types";

interface MediaAssetTableProps {
    assets: MediaAsset[];
    copiedId: string | null;
    onCopyUrl: (url: string, id: string) => void;
    onInspect: (asset: MediaAsset) => void;
    onDelete: (asset: MediaAsset) => void;
}

export default function MediaAssetTable({ assets, copiedId, onCopyUrl, onInspect, onDelete }: MediaAssetTableProps) {
    return (
        <div className="rounded-xl border border-border-custom bg-surface overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-surface-elevated/60 text-text-muted font-mono uppercase text-[10px] border-b border-border-custom">
                        <tr>
                            <th className="px-4 py-3">Asset</th>
                            <th className="px-4 py-3">Folder</th>
                            <th className="px-4 py-3">Format</th>
                            <th className="px-4 py-3">Size</th>
                            <th className="px-4 py-3">Uploaded</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-custom">
                        {assets.map((asset) => (
                            <tr key={asset.id} className="hover:bg-surface-elevated/40 transition-colors group cursor-pointer" onClick={() => onInspect(asset)}>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-surface-elevated flex items-center justify-center relative shrink-0">
                                            <MediaAssetMiniIcon asset={asset} />
                                        </div>
                                        <span className="font-semibold text-foreground group-hover:text-accent truncate max-w-[200px] sm:max-w-xs">
                                            {asset.filename}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-3 font-mono text-text-muted capitalize">{asset.folder}</td>
                                <td className="px-4 py-3 font-mono uppercase text-text-muted">{asset.format}</td>
                                <td className="px-4 py-3 font-mono text-text-muted">{formatBytes(asset.bytes)}</td>
                                <td className="px-4 py-3 text-text-muted">{formatAssetDate(asset.createdAt)}</td>
                                <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                        <button
                                            type="button"
                                            onClick={() => onCopyUrl(asset.url, asset.id)}
                                            className="p-1.5 rounded-lg border border-border-custom hover:border-accent text-text-muted hover:text-accent transition-colors"
                                            title="Copy URL"
                                        >
                                            {copiedId === asset.id ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => window.open(asset.url, "_blank")}
                                            className="p-1.5 rounded-lg border border-border-custom hover:border-accent text-text-muted hover:text-accent transition-colors"
                                            title="Open in new tab"
                                        >
                                            <ExternalLink size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(asset)}
                                            className="p-1.5 rounded-lg border border-border-custom hover:border-red-500 text-text-muted hover:text-red-500 transition-colors"
                                            title="Delete asset"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
