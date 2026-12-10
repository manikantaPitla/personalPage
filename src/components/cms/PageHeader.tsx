import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** Keep the header (and its actions) visible while the page scrolls. */
  sticky?: boolean;
  /** Content width, matching the page container below it. */
  width?: "narrow" | "wide";
}

export const CMS_CONTAINER = {
  narrow: "mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8",
  wide: "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8",
} as const;

export default function PageHeader({
  title,
  description,
  actions,
  sticky = false,
  width = "narrow",
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "border-b border-border-custom",
        sticky && "sticky top-14 z-20 bg-background/90 backdrop-blur-md"
      )}
    >
      <div
        className={cn(
          CMS_CONTAINER[width],
          "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        )}
      >
        <div className="min-w-0">
          <h1 className="text-lg font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-[13px] leading-snug text-text-muted">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-shrink-0 flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
    </div>
  );
}
