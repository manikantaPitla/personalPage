"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ImageIcon, RefreshCw, Search } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";
import AssetThumbnail from "@/components/cms/media/AssetThumbnail";
import { formatBytes, type AssetTypeFilter } from "@/components/cms/media/asset-utils";
import Button from "@/components/cms/ui/Button";
import IconButton from "@/components/cms/ui/IconButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { cn } from "@/lib/utils";

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string, asset?: MediaAsset) => void;
  accept?: AssetTypeFilter;
  defaultFolder?: string;
  title?: string;
}

interface MediaListResponse {
  assets?: MediaAsset[];
  folders?: string[];
}

const emptyMessage = (accept: AssetTypeFilter, query: string): string => {
  if (query) return `No files match "${query}".`;
  const noun = accept === "pdf" ? "PDF documents" : accept === "image" ? "images" : "files";
  return `There are no ${noun} in this folder.`;
};

export default function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  accept = "all",
  defaultFolder = "all",
  title = "Choose from library",
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folders, setFolders] = useState<string[]>(["all"]);
  const [folder, setFolder] = useState(defaultFolder);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selected, setSelected] = useState<MediaAsset | null>(null);

  // Start from the caller's folder each time the dialog opens.
  useEffect(() => {
    if (!isOpen) return;
    setFolder(defaultFolder);
    setSelected(null);
    setQuery("");
  }, [isOpen, defaultFolder]);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (folder !== "all") params.set("folder", folder);
      if (accept !== "all") params.set("type", accept);
      if (query) params.set("search", query);

      const res = await fetch(`/api/media?${params.toString()}`);
      if (res.ok) {
        const data: MediaListResponse = await res.json();
        setAssets(data.assets || []);
        if (data.folders) setFolders(data.folders);
      }
    } catch (err) {
      console.error("Failed to load assets in picker:", err);
    } finally {
      setIsLoading(false);
    }
  }, [folder, accept, query]);

  useEffect(() => {
    if (isOpen) void load();
  }, [isOpen, load]);

  const confirm = () => {
    if (!selected) return;
    onSelect(selected.url, selected);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[85vh] max-w-3xl flex-col p-6">
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
          <DialogDescription className="text-xs text-text-muted">
            Select a file, then choose Use file.
          </DialogDescription>
        </DialogHeader>

        <div className="shrink-0 space-y-3 border-b border-border-custom pb-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search files"
                aria-label="Search files"
                className="field h-9 w-full pl-9 pr-3 text-[13px]"
              />
            </div>
            <IconButton
              label="Refresh"
              icon={<RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />}
              onClick={() => void load()}
              disabled={isLoading}
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {folders.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setFolder(name)}
                aria-pressed={name === folder}
                className={cn(
                  "h-7 flex-shrink-0 rounded-md px-2.5 text-xs font-medium cursor-pointer transition-colors",
                  name === folder
                    ? "bg-accent-soft text-accent"
                    : "text-text-muted hover:bg-foreground/5 hover:text-foreground"
                )}
              >
                {name === "all" ? "All files" : name}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[260px] flex-1 overflow-y-auto py-3">
          {isLoading ? (
            <p className="py-20 text-center text-[13px] text-text-muted">Loading files…</p>
          ) : assets.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border-custom px-6 py-14 text-center">
              <ImageIcon size={24} className="text-text-muted" />
              <p className="text-[13px] font-medium text-foreground">No files found</p>
              <p className="max-w-xs text-xs text-text-muted">{emptyMessage(accept, query)}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {assets.map((asset) => {
                const isSelected = selected?.id === asset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelected(asset)}
                    aria-pressed={isSelected}
                    className={cn(
                      "overflow-hidden rounded-lg border bg-surface text-left cursor-pointer transition-colors",
                      isSelected
                        ? "border-accent ring-2 ring-accent"
                        : "border-border-custom hover:border-accent/50"
                    )}
                  >
                    <span className="relative flex aspect-square items-center justify-center bg-surface-elevated">
                      <AssetThumbnail asset={asset} />
                      {isSelected && (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-text-inverse">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="block border-t border-border-custom px-2 py-1.5">
                      <span className="block truncate text-xs font-medium text-foreground">
                        {asset.filename}
                      </span>
                      <span className="text-[11px] text-text-muted">
                        {formatBytes(asset.bytes)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border-custom pt-3">
          <p className="min-w-0 truncate text-xs text-text-muted">
            {selected ? (
              <span className="font-medium text-foreground">{selected.filename}</span>
            ) : (
              "No file selected"
            )}
          </p>
          <div className="flex gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button
              variant="primary"
              icon={<Check size={13} />}
              disabled={!selected}
              onClick={confirm}
            >
              Use file
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
