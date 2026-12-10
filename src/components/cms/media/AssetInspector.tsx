import { Check, Copy, ExternalLink, Trash2 } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";
import AssetThumbnail from "@/components/cms/media/AssetThumbnail";
import { formatBytes, formatDate, isAssetPdf } from "@/components/cms/media/asset-utils";
import Button, { buttonStyles } from "@/components/cms/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

interface AssetInspectorProps {
  asset: MediaAsset | null;
  copied: boolean;
  onClose: () => void;
  onCopy: (asset: MediaAsset) => void;
  onDelete: (asset: MediaAsset) => void;
}

const metadata = (asset: MediaAsset): [string, string][] => [
  ["Type", isAssetPdf(asset) ? "PDF document" : asset.format.toUpperCase()],
  ["Size", formatBytes(asset.bytes)],
  ["Folder", asset.folder || "root"],
  ["Added", formatDate(asset.createdAt)],
  ...(asset.width && asset.height
    ? ([["Dimensions", `${asset.width} × ${asset.height}`]] as [string, string][])
    : []),
];

export default function AssetInspector({
  asset,
  copied,
  onClose,
  onCopy,
  onDelete,
}: AssetInspectorProps) {
  return (
    <Dialog open={asset !== null} onOpenChange={(open) => !open && onClose()}>
      {asset && (
        <DialogContent className="max-w-2xl p-6">
          <DialogHeader>
            <DialogTitle className="truncate pr-6 text-base font-semibold">
              {asset.filename}
            </DialogTitle>
            <DialogDescription className="text-xs text-text-muted">{asset.id}</DialogDescription>
          </DialogHeader>

          <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-lg border border-border-custom bg-surface-elevated">
            <AssetThumbnail asset={asset} />
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {metadata(asset).map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-text-muted">{label}</dt>
                <dd className="truncate text-[13px] font-medium text-foreground">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center gap-2 rounded-lg border border-border-custom bg-surface-elevated/50 p-1.5 pl-3">
            <code className="min-w-0 flex-1 truncate text-xs text-text-muted">{asset.url}</code>
            <Button
              size="sm"
              icon={copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              onClick={() => onCopy(asset)}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button variant="danger" icon={<Trash2 size={13} />} onClick={() => onDelete(asset)}>
              Delete
            </Button>
            <a
              href={asset.url}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles("primary", "md")}
            >
              <ExternalLink size={13} /> Open original
            </a>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
