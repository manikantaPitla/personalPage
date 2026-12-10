"use client";

import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, Copy, MoreHorizontal, Trash2 } from "lucide-react";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import Badge from "@/components/cms/ui/Badge";
import Button from "@/components/cms/ui/Button";
import IconButton from "@/components/cms/ui/IconButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";

interface ListItemCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Optional thumbnail or icon shown before the title. */
  leading?: ReactNode;
  hidden?: boolean;
  /** Pass to show the "visible on site" switch. */
  onVisibleChange?: (visible: boolean) => void;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate?: () => void;
  onDelete: () => void;
  /** Shown while collapsed. */
  summary?: ReactNode;
  /** The editor, shown while expanded. */
  children: ReactNode;
}

/** One entry in a repeatable list (a job, a degree, a project, a skill group). */
export default function ListItemCard({
  title,
  subtitle,
  leading,
  hidden = false,
  onVisibleChange,
  expanded,
  onExpandedChange,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  summary,
  children,
}: ListItemCardProps) {
  return (
    <article className="card">
      <header className="flex items-center gap-3 px-4 py-3">
        {leading}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-foreground">{title}</h3>
          {subtitle && <p className="truncate text-xs text-text-muted">{subtitle}</p>}
        </div>

        {hidden && (
          <Badge tone="warning" dot className="hidden sm:inline-flex">
            Hidden
          </Badge>
        )}
        {onVisibleChange && (
          <ToggleSwitch
            size="sm"
            checked={!hidden}
            onChange={onVisibleChange}
            ariaLabel={hidden ? "Show on site" : "Hide from site"}
          />
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onExpandedChange(!expanded)}
          aria-expanded={expanded}
          icon={expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        >
          {expanded ? "Done" : "Edit"}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label="More actions" icon={<MoreHorizontal size={16} />} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={onMoveUp} disabled={!canMoveUp}>
              <ChevronUp size={14} />
              <span>Move up</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onMoveDown} disabled={!canMoveDown}>
              <ChevronDown size={14} />
              <span>Move down</span>
            </DropdownMenuItem>
            {onDuplicate && (
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy size={14} />
                <span>Duplicate</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              className="text-red-500 focus:bg-red-500/10 focus:text-red-500"
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {expanded ? (
        <div className="space-y-4 border-t border-border-custom px-4 py-4">{children}</div>
      ) : (
        summary && <div className="px-4 pb-4">{summary}</div>
      )}
    </article>
  );
}
