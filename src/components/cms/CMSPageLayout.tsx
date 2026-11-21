import type { ReactNode } from "react";
import CMSHeader, { type CMSHeaderProps } from "./CMSHeader";

export interface CMSPageLayoutProps extends CMSHeaderProps {
  children: ReactNode;
  containerClassName?: string;
}

/**
 * Unified, reusable page wrapper for CMS dashboard sections.
 * Guarantees consistent typography, max container widths, and action headers.
 */
export default function CMSPageLayout({
  children,
  containerClassName = "",
  ...headerProps
}: CMSPageLayoutProps) {
  return (
    <div className={`max-w-5xl mx-auto space-y-8 pb-12 ${containerClassName}`}>
      <CMSHeader {...headerProps} />
      {children}
    </div>
  );
}
