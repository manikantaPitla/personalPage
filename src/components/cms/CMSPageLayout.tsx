"use client";

import type { ReactNode } from "react";
import CMSHeader, { type CMSHeaderProps } from "./CMSHeader";
import { CMS_CONTAINER } from "./PageHeader";

export interface CMSPageLayoutProps extends CMSHeaderProps {
  children: ReactNode;
  containerClassName?: string;
}

/**
 * Standard page shell for CMS sections: sticky header with actions, then a
 * centred content column. Every editor page uses this so layouts stay consistent.
 */
export default function CMSPageLayout({
  children,
  containerClassName = "",
  width = "narrow",
  ...headerProps
}: CMSPageLayoutProps) {
  return (
    <>
      <CMSHeader width={width} {...headerProps} />
      <div className={`${CMS_CONTAINER[width]} space-y-5 py-6 pb-16 ${containerClassName}`}>
        {children}
      </div>
    </>
  );
}
