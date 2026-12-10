import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ToolbarButtonProps {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  tone?: "danger";
}

export default function ToolbarButton({
  label,
  icon,
  onClick,
  active = false,
  disabled = false,
  tone,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer",
        "disabled:pointer-events-none disabled:opacity-30",
        tone === "danger"
          ? "text-red-500 hover:bg-red-500/10"
          : active
            ? "bg-accent-soft text-accent"
            : "text-text-muted hover:bg-foreground/5 hover:text-foreground"
      )}
    >
      {icon}
    </button>
  );
}
