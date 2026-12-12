"use client";

import { useState, type ReactNode } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export interface CMSHeaderProps {
    eyebrow: string;
    title: ReactNode;
    description?: ReactNode;
    saveLabel?: string;
    onSave?: () => void | Promise<unknown>;
    showSaveToast?: boolean;
    extraActions?: ReactNode;
    hideSaveButton?: boolean;
    hasChanges?: boolean;
    className?: string;
}

export default function CMSHeader({
    eyebrow,
    title,
    description,
    saveLabel = "Save Changes",
    onSave,
    showSaveToast = true,
    extraActions,
    hideSaveButton = false,
    hasChanges = true,
    className = "",
}: CMSHeaderProps) {
    const [saved, setSaved] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const sectionLabel = typeof title === "string" ? title : "Section";

    const handleSave = async () => {
        if (!onSave || !hasChanges) return;
        setIsPending(true);
        try {
            await onSave();
            if (showSaveToast) {
                setSaved(true);
                toast.success("Saved successfully", {
                    description: `${sectionLabel} has been updated in database.`,
                });
                setTimeout(() => setSaved(false), 2400);
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Failed to save changes.";
            toast.error("Save error", { description: msg });
        } finally {
            setIsPending(false);
        }
    };

    return (
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border-custom ${className}`}>
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="h-px w-4 bg-accent flex-shrink-0" />
                    <span className="font-mono text-accent text-[10px] font-semibold tracking-widest uppercase">{eyebrow}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">{title}</h1>
                {description && <p className="text-xs sm:text-sm text-text-muted mt-0.5 leading-relaxed">{description}</p>}
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 self-start sm:self-auto flex-wrap">
                {extraActions}
                {!hideSaveButton && onSave && (
                    <>
                        <button
                            type="button"
                            onClick={() => hasChanges && setShowConfirm(true)}
                            disabled={isPending || !hasChanges || saved}
                            title={!hasChanges && !saved ? "No unsaved changes" : undefined}
                            className={`inline-flex items-center gap-1.5 sm:gap-2 font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-lg transition-all duration-200 ${
                                saved
                                    ? "bg-emerald-600 text-white shadow-sm cursor-default"
                                    : "bg-accent hover:bg-accent-hover text-text-inverse shadow-sm shadow-accent/15 hover:shadow-md hover:shadow-accent/25 cursor-pointer active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-accent disabled:hover:shadow-sm disabled:active:scale-100"
                            }`}
                        >
                            {isPending ? (
                                <>
                                    <Loader2 size={15} className="animate-spin" /> Saving...
                                </>
                            ) : saved ? (
                                <>
                                    <Check size={16} /> Saved!
                                </>
                            ) : (
                                <>
                                    <Sparkles size={15} /> {saveLabel}
                                </>
                            )}
                        </button>

                        <ConfirmDialog
                            isOpen={showConfirm}
                            onOpenChange={setShowConfirm}
                            title={`Save changes to ${sectionLabel}?`}
                            description="This will update the live database and publish your updates to the portfolio."
                            confirmLabel="Save & Publish"
                            cancelLabel="Cancel"
                            destructive={false}
                            icon={<Sparkles size={18} />}
                            onConfirm={handleSave}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
