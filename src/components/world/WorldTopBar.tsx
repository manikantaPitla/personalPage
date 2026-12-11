import Link from "next/link";
import { ArrowLeft, Box, List } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { LABELS } from "./world-meta";
import type { WorldId } from "./types";

export type WorldView = "3d" | "list";

interface WorldTopBarProps {
  title: string;
  ids: WorldId[];
  active: WorldId | null;
  view: WorldView;
  /** False when 3D cannot run on this device, so the view switch is hidden. */
  canUse3D: boolean;
  onSelect: (id: WorldId) => void;
  onViewChange: (view: WorldView) => void;
}

const SIDE_GUTTER = {
  paddingLeft: "max(16px, env(safe-area-inset-left, 0px))",
  paddingRight: "max(16px, env(safe-area-inset-right, 0px))",
};

export default function WorldTopBar(props: WorldTopBarProps) {
  const { title, ids, active, view, canUse3D, onSelect, onViewChange } = props;
  return (
    <div
      className="absolute inset-x-0 top-0 flex flex-col gap-3 pt-4 pointer-events-none"
      style={SIDE_GUTTER}
    >
      <div className="flex items-center justify-between gap-3 min-w-0">
        <Link
          href="/"
          className="pointer-events-auto btn-ghost px-4 py-2.5 text-sm flex-shrink-0"
          aria-label="Back to the main site"
        >
          <ArrowLeft size={14} /> <span className="hidden sm:inline">Back to site</span>
        </Link>
        <div className="pointer-events-auto flex items-center gap-3 min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">{title}</h1>
          {canUse3D && (
            <button
              type="button"
              onClick={() => onViewChange(view === "3d" ? "list" : "3d")}
              className="btn-ghost px-3.5 py-2 text-xs flex-shrink-0 cursor-pointer"
            >
              {view === "3d" ? <List size={14} /> : <Box size={14} />}
              {view === "3d" ? "List view" : "3D view"}
            </button>
          )}
          <ThemeToggle />
        </div>
      </div>
      {view === "3d" && (
        <nav
          aria-label="World sections"
          className="pointer-events-auto flex gap-1.5 overflow-x-auto scrollbar-thin pb-1 min-w-0"
        >
          {ids.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-pressed={active === id}
              className={`flex-shrink-0 text-[13px] font-medium px-4 py-2 rounded-full border transition-colors cursor-pointer ${
                active === id
                  ? "bg-foreground text-background border-transparent"
                  : "pill text-foreground hover:border-accent"
              }`}
            >
              {LABELS[id]}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
