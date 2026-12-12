"use client";

import Image from "next/image";
import { Check, Copy, ExternalLink, FileText, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { formatAssetDate, formatBytes, getAssetThumbnailUrl, isPdfAsset } from "../utils/media-formatters";
import type { MediaAsset } from "../types";

interface AssetInspectorDialogProps {
    asset: MediaAsset | null;
    onClose: () => void;
    copiedId: string | null;
    onCopyUrl: (url: string, id: string) => void;
    onDelete: (asset: MediaAsset) => void;
}

export default function AssetInspectorDialog({ asset, onClose, copiedId, onCopyUrl, onDelete }: AssetInspectorDialogProps) {
    return (
        <Dialog open={Boolean(asset)} onOpenChange={(open) => !open && onClose()}>
            {asset && (
                <DialogContent className="max-w-2xl bg-surface border-border-custom p-6">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-base font-semibold truncate pr-6">{asset.filename}</DialogTitle>
                        <DialogDescription className="text-xs text-text-muted font-mono">{asset.id}</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border-custom bg-surface-elevated/40 flex items-center justify-center">
                            {!isPdfAsset(asset) ? (
                                <Image src={asset.url} alt={asset.filename} fill className="object-contain" />
                            ) : (
                                <div className="flex flex-col items-center justify-center p-6 text-center w-full h-full">
                                    {getAssetThumbnailUrl(asset) ? (
                                        <div className="relative w-full h-44 mb-3">
                                            <Image src={getAssetThumbnailUrl(asset)!} alt={asset.filename} fill className="object-contain" unoptimized />
                                        </div>
                                    ) : (
                                        <FileText size={48} className="text-red-500 mb-2" />
                                    )}
                                    <span className="text-sm font-semibold text-foreground">{asset.filename}</span>
                                    <a
                                        href={asset.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors shadow-xs"
                                    >
                                        <ExternalLink size={13} /> View Full PDF Document
                                    </a>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl border border-border-custom bg-surface-elevated/40 text-xs">
                            <div>
                                <span className="font-mono text-[10px] uppercase text-text-muted block">Format</span>
                                <span className="font-semibold uppercase">{asset.format}</span>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase text-text-muted block">File Size</span>
                                <span className="font-semibold font-mono">{formatBytes(asset.bytes)}</span>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase text-text-muted block">Dimensions</span>
                                <span className="font-semibold font-mono">{asset.width && asset.height ? `${asset.width} × ${asset.height}` : "Document"}</span>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase text-text-muted block">Uploaded</span>
                                <span className="font-semibold">{formatAssetDate(asset.createdAt)}</span>
                            </div>
                        </div>

                        <div>
                            <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted block mb-1">Cloudinary URL</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={asset.url}
                                    className="flex-1 bg-surface border border-border-custom rounded-lg px-3 py-2 text-xs font-mono text-foreground focus:outline-none"
                                />
                                <Button onClick={() => onCopyUrl(asset.url, asset.id)} className="shrink-0">
                                    {copiedId === asset.id ? <Check size={14} /> : <Copy size={14} />}
                                    <span>{copiedId === asset.id ? "Copied" : "Copy URL"}</span>
                                </Button>
                            </div>
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-border-custom">
                            <a
                                href={asset.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-foreground transition-colors"
                            >
                                <ExternalLink size={13} /> Open in browser
                            </a>
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                    onDelete(asset);
                                    onClose();
                                }}
                            >
                                <Trash2 size={13} /> Delete Asset
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            )}
        </Dialog>
    );
}
