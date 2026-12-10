import { FolderPlus, Trash2 } from "lucide-react";
import { PROTECTED_FOLDERS } from "@/components/cms/media/asset-utils";
import Button from "@/components/cms/ui/Button";
import { cn } from "@/lib/utils";

interface FolderTabsProps {
  folders: string[];
  selected: string;
  onSelect: (folder: string) => void;
  onNewFolder: () => void;
  onDeleteFolder: (folder: string) => void;
}

const labelFor = (folder: string): string => (folder === "all" ? "All files" : folder);

export default function FolderTabs({
  folders,
  selected,
  onSelect,
  onNewFolder,
  onDeleteFolder,
}: FolderTabsProps) {
  const canDelete = selected !== "all" && !PROTECTED_FOLDERS.includes(selected);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {folders.map((folder) => (
        <button
          key={folder}
          type="button"
          onClick={() => onSelect(folder)}
          aria-pressed={folder === selected}
          className={cn(
            "h-8 rounded-lg px-3 text-xs font-medium cursor-pointer transition-colors",
            folder === selected
              ? "bg-accent-soft text-accent"
              : "text-text-muted hover:bg-foreground/5 hover:text-foreground"
          )}
        >
          {labelFor(folder)}
        </button>
      ))}
      <span className="mx-1 hidden h-5 w-px bg-border-custom sm:block" aria-hidden />
      <Button size="sm" variant="ghost" icon={<FolderPlus size={13} />} onClick={onNewFolder}>
        New folder
      </Button>
      {canDelete && (
        <Button
          size="sm"
          variant="danger"
          icon={<Trash2 size={13} />}
          onClick={() => onDeleteFolder(selected)}
        >
          Delete folder
        </Button>
      )}
    </div>
  );
}
