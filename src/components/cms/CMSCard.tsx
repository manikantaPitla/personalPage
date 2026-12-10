import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CMSCardProps {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Remove body padding, e.g. for tables and lists that run edge to edge. */
  flush?: boolean;
  className?: string;
}

export default function CMSCard({
  title,
  description,
  action,
  children,
  footer,
  flush = false,
  className,
}: CMSCardProps) {
  const hasHeader = Boolean(title || action);

  return (
    <section className={cn("card", className)}>
      {hasHeader && (
        <header className="flex flex-col gap-3 border-b border-border-custom px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {title && (
              <h2 className="text-sm font-semibold leading-snug text-foreground break-words">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-[13px] leading-snug text-text-muted break-words">
                {description}
              </p>
            )}
          </div>
          {action && (
            <div className="flex flex-shrink-0 flex-wrap items-center gap-2">{action}</div>
          )}
        </header>
      )}

      {children !== undefined && children !== null && (
        <div className={flush ? "" : "p-5"}>{children}</div>
      )}

      {footer && (
        <footer className="flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t border-border-custom bg-surface-elevated/60 px-5 py-3">
          {footer}
        </footer>
      )}
    </section>
  );
}
