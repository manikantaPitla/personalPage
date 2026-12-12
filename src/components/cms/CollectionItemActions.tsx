"use client";

import { ChevronUp, Copy, Edit2, MoreVertical, MoveDown, MoveUp, Trash2 } from "lucide-react";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/DropdownMenu";

interface CollectionItemActionsProps {
    isExpanded: boolean;
    onToggleExpand: () => void;
    isHidden?: boolean;
    onToggleHidden?: (visible: boolean) => void;
    canMoveUp: boolean;
    canMoveDown: boolean;
    onMoveUp: () => void;
    onMoveDown: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
    deleteLabel?: string;
}

export default function CollectionItemActions({
    isExpanded,
    onToggleExpand,
    isHidden,
    onToggleHidden,
    canMoveUp,
    canMoveDown,
    onMoveUp,
    onMoveDown,
    onDuplicate,
    onDelete,
    deleteLabel = "Delete Entry",
}: CollectionItemActionsProps) {
    return (
        <div className="flex items-center gap-1.5">
            {onToggleHidden !== undefined && isHidden !== undefined && (
                <div className="flex items-center gap-1.5 px-1" title={!isHidden ? "Visible on public site" : "Hidden from public site"}>
                    <span className="text-xs text-text-muted hidden sm:inline">{!isHidden ? "Visible" : "Hidden"}</span>
                    <ToggleSwitch size="sm" checked={!isHidden} onChange={onToggleHidden} />
                </div>
            )}

            <button
                type="button"
                onClick={onToggleExpand}
                className={`px-3 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                    isExpanded ? "border-accent/40 bg-accent-soft text-accent" : "border-border-custom hover:border-accent hover:text-accent text-foreground"
                }`}
            >
                {isExpanded ? "Done" : "Edit"}
            </button>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button type="button" className="p-1.5 text-text-muted hover:text-foreground rounded transition-colors cursor-pointer" title="More options">
                        <MoreVertical size={16} />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onClick={onToggleExpand}>
                        {isExpanded ? <ChevronUp size={14} /> : <Edit2 size={14} />}
                        <span>{isExpanded ? "Done" : "Edit Details"}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onMoveUp} disabled={!canMoveUp}>
                        <MoveUp size={14} />
                        <span>Move Up</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onMoveDown} disabled={!canMoveDown}>
                        <MoveDown size={14} />
                        <span>Move Down</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onDuplicate}>
                        <Copy size={14} />
                        <span>Duplicate</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onDelete} className="text-red-500 focus:bg-red-500/10 focus:text-red-500">
                        <Trash2 size={14} />
                        <span>{deleteLabel}</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
