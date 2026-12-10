import Image from "next/image";
import { FolderKanban } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProjectThumbProps {
  src: string;
  alt: string;
  dimmed: boolean;
}

export default function ProjectThumb({ src, alt, dimmed }: ProjectThumbProps) {
  return (
    <span
      className={cn(
        "relative hidden h-10 w-16 flex-shrink-0 overflow-hidden rounded-md border border-border-custom bg-surface-elevated sm:flex sm:items-center sm:justify-center",
        dimmed && "opacity-50"
      )}
    >
      {src ? (
        <Image src={src} alt={alt} fill unoptimized className="object-cover" />
      ) : (
        <FolderKanban size={16} className="text-text-muted" aria-hidden />
      )}
    </span>
  );
}
