import { FileText, HardDrive, Image as ImageIcon, Layers } from "lucide-react";
import type { ReactNode } from "react";
import { formatBytes } from "@/components/cms/media/asset-utils";
import type { MediaStats } from "@/components/cms/media/useMediaLibrary";

interface StatProps {
  icon: ReactNode;
  label: string;
  value: string;
}

function Stat({ icon, label, value }: StatProps) {
  return (
    <div className="card flex items-center gap-3 p-3.5">
      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold leading-tight text-foreground tabular-nums">
          {value}
        </p>
        <p className="text-xs text-text-muted">{label}</p>
      </div>
    </div>
  );
}

export default function MediaStatsStrip({ stats }: { stats: MediaStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat icon={<Layers size={16} />} label="Total files" value={String(stats.total)} />
      <Stat icon={<ImageIcon size={16} />} label="Images" value={String(stats.images)} />
      <Stat icon={<FileText size={16} />} label="Documents" value={String(stats.docs)} />
      <Stat
        icon={<HardDrive size={16} />}
        label="Storage used"
        value={formatBytes(stats.storage)}
      />
    </div>
  );
}
