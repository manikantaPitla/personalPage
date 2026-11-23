import type { ReactNode } from "react";

interface CMSCardProps {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export default function CMSCard({
  title,
  description,
  action,
  children,
  footer,
  className = "",
}: CMSCardProps) {
  const hasHeader = Boolean(title || action);

  return (
    <div
      className={`bg-surface border border-border-custom/80 rounded-xl transition-all duration-200 shadow-xs ${className}`}
    >
      {hasHeader && (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0 flex-1">
            {title && (
              <h3 className="text-sm sm:text-base font-bold text-foreground leading-snug break-words">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs text-text-muted mt-1 leading-relaxed break-words">
                {description}
              </p>
            )}
          </div>
          {action && (
            <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-start flex-shrink-0 pt-0.5">
              {action}
            </div>
          )}
        </div>
      )}

      <div className={`px-5 pb-5 sm:px-6 sm:pb-6 ${hasHeader ? "pt-4" : "pt-5 sm:pt-6"}`}>
        {children}
      </div>

      {footer && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6 flex flex-wrap items-center justify-between gap-2">
          {footer}
        </div>
      )}
    </div>
  );
}
