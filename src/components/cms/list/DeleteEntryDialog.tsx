"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface DeleteEntryDialogProps {
  /** Title of the entry to delete. The dialog is open while this is not null. */
  title: string | null;
  /** What is being deleted, e.g. "project". Used when no title is available. */
  noun: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteEntryDialog({
  title,
  noun,
  description,
  onConfirm,
  onCancel,
}: DeleteEntryDialogProps) {
  return (
    <ConfirmDialog
      isOpen={title !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
      title={title !== null ? `Delete "${title}"?` : `Delete ${noun}?`}
      description={description}
      onConfirm={onConfirm}
    />
  );
}
