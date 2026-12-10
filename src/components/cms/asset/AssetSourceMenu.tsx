import { ChevronDown, FolderOpen, UploadCloud } from "lucide-react";
import Button from "@/components/cms/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";

interface AssetSourceMenuProps {
  label: string;
  variant: "primary" | "secondary";
  isUploading: boolean;
  onPickFile: () => void;
  onPickLibrary: () => void;
}

/** "Upload" button that offers the device or the media library as the source. */
export default function AssetSourceMenu({
  label,
  variant,
  isUploading,
  onPickFile,
  onPickLibrary,
}: AssetSourceMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} loading={isUploading} icon={<UploadCloud size={14} />}>
          {isUploading ? "Uploading…" : label}
          {!isUploading && <ChevronDown size={13} />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuItem onClick={onPickFile}>
          <UploadCloud size={14} />
          <span>Upload from device</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onPickLibrary}>
          <FolderOpen size={14} />
          <span>Choose from library</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
