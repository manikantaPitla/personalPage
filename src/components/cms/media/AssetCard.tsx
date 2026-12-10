import { Check, Copy, Eye, Trash2 } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";
import AssetThumbnail from "@/components/cms/media/AssetThumbnail";
import { formatBytes } from "@/components/cms/media/asset-utils";
import IconButton from "@/components/cms/ui/IconButton";

export interface AssetActions {
  copiedId: string | null;
  onOpen: (asset: MediaAsset) => void;
  onCopy: (asset: MediaAsset) => void;
  onDelete: (asset: MediaAsset) => void;
}

interface AssetCardProps extends AssetActions {
  asset: MediaAsset;
}

export default function AssetCard({ asset, copiedId, onOpen, onCopy, onDelete }: AssetCardProps) {
  const copied = copiedId === asset.id;

  return (
    <article className="card group overflow-hidden">
      <button
        type="button"
        onClick={() => onOpen(asset)}
        aria-label={`Open ${asset.filename}`}
        className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-surface-elevated cursor-pointer"
      >
        <AssetThumbnail asset={asset} />
      </button>
      <div className="space-y-2 p-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-foreground" title={asset.filename}>
            {asset.filename}
          </p>
          <p className="text-xs text-text-muted">
            {asset.format.toUpperCase()} · {formatBytes(asset.bytes)}
          </p>
        </div>
        <div className="flex items-center gap-0.5 -ml-1.5">
          <IconButton label="Preview" icon={<Eye size={15} />} onClick={() => onOpen(asset)} />
          <IconButton
            label={copied ? "Copied" : "Copy URL"}
            icon={copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
            onClick={() => onCopy(asset)}
          />
          <IconButton
            label="Delete"
            tone="danger"
            icon={<Trash2 size={15} />}
            onClick={() => onDelete(asset)}
            className="ml-auto"
          />
        </div>
      </div>
    </article>
  );
}
