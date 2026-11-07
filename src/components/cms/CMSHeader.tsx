"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

interface CMSHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  showSaveToast?: boolean;
}

export default function CMSHeader({
  eyebrow,
  title,
  description,
  actionLabel = "Save Changes",
  onAction,
  showSaveToast = true,
}: CMSHeaderProps) {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (onAction) onAction();
    if (showSaveToast) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2400);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-border-custom mb-6 sm:mb-8">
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
          <p className="text-xs sm:text-sm text-text-muted mt-1 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 self-start sm:self-auto">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg transition-all duration-200 shadow-sm shadow-accent/15 hover:shadow-md hover:shadow-accent/25 cursor-pointer active:scale-95"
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
      </div>
    </div>
  );
}
