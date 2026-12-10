import type { ComponentType } from "react";
import { Command } from "cmdk";
import { cn } from "@/lib/utils";

interface PaletteItemProps {
  label: string;
  description: string;
  icon: ComponentType<{ size?: number }>;
  /** Text cmdk matches the query against. */
  value: string;
  onSelect: () => void;
  tone?: "danger";
}

export default function PaletteItem({
  label,
  description,
  icon: Icon,
  value,
  onSelect,
  tone,
}: PaletteItemProps) {
  const danger = tone === "danger";
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className={cn(
        "group flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-foreground transition-colors",
        danger
          ? "text-red-600 data-[selected=true]:bg-red-500/10 dark:text-red-400"
          : "data-[selected=true]:bg-accent-soft data-[selected=true]:text-accent"
      )}
    >
      <span
        className={cn(
          "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md border border-border-custom bg-surface-elevated",
          danger
            ? "text-red-500"
            : "text-text-muted group-data-[selected=true]:border-accent/30 group-data-[selected=true]:text-accent"
        )}
      >
        <Icon size={15} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-medium leading-tight">{label}</span>
        <span className="block truncate text-xs text-text-muted">{description}</span>
      </span>
    </Command.Item>
  );
}
