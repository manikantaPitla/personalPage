import { LayoutGrid, List, Search } from "lucide-react";
import type { AssetTypeFilter, AssetViewMode } from "@/components/cms/media/asset-utils";
import SegmentedControl from "@/components/cms/ui/SegmentedControl";

interface MediaToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  type: AssetTypeFilter;
  onTypeChange: (value: AssetTypeFilter) => void;
  view: AssetViewMode;
  onViewChange: (value: AssetViewMode) => void;
}

export default function MediaToolbar({
  query,
  onQueryChange,
  type,
  onTypeChange,
  view,
  onViewChange,
}: MediaToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-xs">
        <Search
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search files"
          aria-label="Search files"
          className="field h-9 w-full pl-9 pr-3 text-[13px]"
        />
      </div>

      <div className="flex items-center gap-2">
        <SegmentedControl
          label="File type"
          value={type}
          onChange={onTypeChange}
          options={[
            { value: "all", label: "All" },
            { value: "image", label: "Images" },
            { value: "pdf", label: "PDFs" },
          ]}
        />
        <SegmentedControl
          label="View"
          value={view}
          onChange={onViewChange}
          options={[
            { value: "grid", label: "Grid", icon: <LayoutGrid size={12} /> },
            { value: "list", label: "List", icon: <List size={12} /> },
          ]}
        />
      </div>
    </div>
  );
}
