"use client";

import { useState, type ReactNode } from "react";
import { Check, Sparkles } from "lucide-react";

export interface CMSHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
  showSaveToast?: boolean;
  actions?: ReactNode;
  hideDefaultAction?: boolean;
  className?: string;
}

export default function CMSHeader({
  eyebrow,
  title,
  description,
  actionLabel = "Save Changes",
  onAction,
  showSaveToast = true,
  actions,
  hideDefaultAction = false,
  className = "",
}: CMSHeaderProps) {
  const [saved, setSaved] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleSave = async () => {
    if (!onAction) return;
    setIsPending(true);
    try {
      await onAction();
      if (showSaveToast) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2400);
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-border-custom mb-6 sm:mb-8 ${className}`}
    >
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="h-px w-5 bg-accent flex-shrink-0" />
          <span className="font-mono text-accent text-[11px] font-semibold tracking-widest uppercase">
            {eyebrow}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 self-start sm:self-auto flex-wrap">
        {actions}
        {!hideDefaultAction && onAction && (
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-xs sm:text-sm px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-lg transition-all duration-200 shadow-sm shadow-accent/15 hover:shadow-md hover:shadow-accent/25 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {saved ? (
              <>
                <Check size={16} /> Saved!
              </>
            ) : (
              <>
                <Sparkles size={15} /> {actionLabel}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
