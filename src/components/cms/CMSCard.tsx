import type { ReactNode } from "react";

interface CMSCardProps {
  title?: string;
  description?: string;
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
  return (
    <div
      className={`bg-surface border border-border-custom rounded-xl overflow-hidden transition-all duration-200 shadow-sm ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-border-custom bg-surface/50">
          <div className="min-w-0 flex-1">
            {title && (
              <h3 className="text-sm sm:text-base font-bold text-foreground leading-snug break-words">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs text-text-muted mt-0.5 leading-relaxed break-words">
                {description}
              </p>
            )}
          </div>
          {action && (
            <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-center flex-shrink-0">
              {action}
            </div>
          )}
        </div>
      )}

      <div className="p-4 sm:p-6">{children}</div>

      {footer && (
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 bg-background/50 border-t border-border-custom flex flex-wrap items-center justify-between gap-2">
          {footer}
        </div>
      )}
    </div>
  );
}
