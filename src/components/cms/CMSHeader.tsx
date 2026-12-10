"use client";

import type { ReactNode } from "react";
import PageHeader from "@/components/cms/PageHeader";
import SaveAction from "@/components/cms/SaveAction";

export interface CMSHeaderProps {
  title: string;
  description?: string;
  /** Kept so existing pages compile; the new header does not show an eyebrow. */
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
  showSaveToast?: boolean;
  actions?: ReactNode;
  hideDefaultAction?: boolean;
  sticky?: boolean;
  width?: "narrow" | "wide";
}

/** Page header with optional extra actions and the standard save button. */
export default function CMSHeader({
  title,
  description,
  actionLabel,
  onAction,
  showSaveToast = true,
  actions,
  hideDefaultAction = false,
  sticky = true,
  width = "narrow",
}: CMSHeaderProps) {
  return (
    <PageHeader
      title={title}
      description={description}
      sticky={sticky}
      width={width}
      actions={
        <>
          {actions}
          {!hideDefaultAction && onAction && (
            <SaveAction
              title={title}
              label={actionLabel}
              onSave={onAction}
              showToast={showSaveToast}
            />
          )}
        </>
      }
    />
  );
}
