import { Check, Copy, Eye, Trash2 } from "lucide-react";
import type { MediaAsset } from "@/app/api/media/route";
import type { AssetActions } from "@/components/cms/media/AssetCard";
import AssetThumbnail from "@/components/cms/media/AssetThumbnail";
import { formatBytes, formatDate } from "@/components/cms/media/asset-utils";
import Badge from "@/components/cms/ui/Badge";
import IconButton from "@/components/cms/ui/IconButton";

interface AssetTableProps extends AssetActions {
  assets: MediaAsset[];
}

export default function AssetTable({
  assets,
  copiedId,
  onOpen,
  onCopy,
  onDelete,
}: AssetTableProps) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-border-custom text-xs text-text-muted">
            <th className="px-4 py-2.5 font-medium">Name</th>
            <th className="px-4 py-2.5 font-medium">Folder</th>
            <th className="px-4 py-2.5 font-medium">Size</th>
            <th className="px-4 py-2.5 font-medium">Added</th>
            <th className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border-custom">
          {assets.map((asset) => {
            const copied = copiedId === asset.id;
            return (
              <tr key={asset.id} className="hover:bg-foreground/[0.03]">
                <td className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => onOpen(asset)}
                    className="flex min-w-0 items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-md border border-border-custom bg-surface-elevated">
                      <AssetThumbnail asset={asset} size="mini" />
                    </span>
                    <span className="truncate font-medium text-foreground">{asset.filename}</span>
                  </button>
                </td>
                <td className="px-4 py-2.5">
                  <Badge>{asset.folder || "root"}</Badge>
                </td>
                <td className="px-4 py-2.5 text-text-muted tabular-nums">
                  {formatBytes(asset.bytes)}
                </td>
                <td className="px-4 py-2.5 text-text-muted">{formatDate(asset.createdAt)}</td>
                <td className="px-4 py-2.5">
                  <div className="flex justify-end gap-0.5">
                    <IconButton
                      label="Preview"
                      icon={<Eye size={15} />}
                      onClick={() => onOpen(asset)}
                    />
                    <IconButton
                      label={copied ? "Copied" : "Copy URL"}
                      icon={
                        copied ? (
                          <Check size={15} className="text-emerald-500" />
                        ) : (
                          <Copy size={15} />
                        )
                      }
                      onClick={() => onCopy(asset)}
                    />
                    <IconButton
                      label="Delete"
                      tone="danger"
                      icon={<Trash2 size={15} />}
                      onClick={() => onDelete(asset)}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
