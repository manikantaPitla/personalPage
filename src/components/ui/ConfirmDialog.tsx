"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./Dialog";
import { AlertTriangle, Trash2 } from "lucide-react";

interface ConfirmDialogProps {
    title?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void | Promise<void>;
    trigger?: React.ReactNode;
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    destructive?: boolean;
    icon?: React.ReactNode;
}

export function ConfirmDialog({
    title = "Are you absolutely sure?",
    description = "This action will permanently delete this item from the database. This action cannot be undone.",
    confirmLabel = "Delete",
    cancelLabel = "Cancel",
    onConfirm,
    trigger,
    isOpen,
    onOpenChange,
    destructive = true,
    icon,
}: ConfirmDialogProps) {
    const [open, setOpen] = React.useState(false);
    const [isPending, setIsPending] = React.useState(false);

    const controlled = isOpen !== undefined;
    const currentOpen = controlled ? isOpen : open;
    const handleOpenChange = (val: boolean) => {
        if (controlled) {
            onOpenChange?.(val);
        } else {
            setOpen(val);
        }
    };

    const handleConfirm = async () => {
        setIsPending(true);
        try {
            await onConfirm();
            handleOpenChange(false);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Dialog open={currentOpen} onOpenChange={handleOpenChange}>
            {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader className="flex flex-row items-start gap-3 text-left">
                    <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                            destructive ? "bg-red-500/10 text-red-500" : "bg-accent-soft text-accent"
                        }`}
                    >
                        {icon ? icon : destructive ? <Trash2 size={18} /> : <AlertTriangle size={18} />}
                    </div>
                    <div className="space-y-1">
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>{description}</DialogDescription>
                    </div>
                </DialogHeader>

                <DialogFooter className="gap-2 sm:gap-0 pt-2">
                    <button
                        type="button"
                        onClick={() => handleOpenChange(false)}
                        disabled={isPending}
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-text-muted hover:text-foreground border border-border-custom bg-surface hover:bg-surface/80 transition-colors cursor-pointer"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isPending}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50 ${
                            destructive ? "bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/20" : "bg-accent hover:bg-accent-hover"
                        }`}
                    >
                        {isPending ? "Processing..." : confirmLabel}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
