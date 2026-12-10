import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared look for every row in the sidebar (links, external links and buttons). */
export function sidebarRowStyles(active: boolean, collapsed: boolean, tone?: "danger"): string {
  return cn(
    "group relative flex w-full items-center rounded-lg text-[13px] font-medium no-underline",
    "transition-colors duration-150 cursor-pointer",
    collapsed ? "h-9 w-9 justify-center self-center" : "h-9 gap-2.5 px-2.5",
    active
      ? "bg-accent-soft text-accent"
      : tone === "danger"
        ? "text-text-muted hover:bg-red-500/10 hover:text-red-500"
        : "text-text-muted hover:bg-foreground/5 hover:text-foreground"
  );
}

interface SidebarRowContentProps {
  icon: ReactNode;
  label: string;
  collapsed: boolean;
}

/** Icon plus label. The label is hidden (but still announced) when the sidebar is collapsed. */
export function SidebarRowContent({ icon, label, collapsed }: SidebarRowContentProps) {
  return (
    <>
      <span className="flex-shrink-0">{icon}</span>
      <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
    </>
  );
}
