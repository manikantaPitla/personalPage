"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useListEditor } from "@/hooks/useListEditor";

interface EntryListOptions<T> {
  /** Name shown in toasts and in the delete dialog. */
  getTitle: (item: T) => string;
}

interface AddOptions {
  position?: "start" | "end";
  /** Success toast shown after the entry is added. */
  message?: string;
}

/** Where an open entry ends up after another entry moves from one index to another. */
const shiftAfterMove = (current: number, from: number, to: number): number => {
  if (current === from) return to;
  if (from < to && current > from && current <= to) return current - 1;
  if (from > to && current >= to && current < from) return current + 1;
  return current;
};

/**
 * Everything a repeatable-entry page needs on top of `useListEditor`:
 * which entry is open for editing, delete confirmation and the matching toasts.
 */
export function useEntryList<T>(initial: T[], { getTitle }: EntryListOptions<T>) {
  const editor = useListEditor<T>(initial);
  const { items, add, remove, move, duplicate } = editor;

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);

  const setExpanded = (index: number, expanded: boolean) =>
    setExpandedIndex(expanded ? index : null);

  const addEntry = (item: T, { position = "start", message }: AddOptions = {}) => {
    add(item, position);
    setExpandedIndex(position === "start" ? 0 : items.length);
    if (message) toast.success(message);
  };

  const moveEntry = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    move(from, to);
    setExpandedIndex((current) => (current === null ? null : shiftAfterMove(current, from, to)));
  };

  const duplicateEntry = (index: number, transform: (item: T) => T) => {
    const source = items[index];
    if (source === undefined) return;
    duplicate(index, transform);
    setExpandedIndex((current) => (current !== null && current > index ? current + 1 : current));
    toast.success(`Duplicated "${getTitle(source)}"`);
  };

  const requestDelete = (index: number) => setPendingDelete(index);
  const cancelDelete = () => setPendingDelete(null);

  const confirmDelete = () => {
    if (pendingDelete === null) return;
    const index = pendingDelete;
    const target = items[index];
    remove(index);
    setExpandedIndex((current) => {
      if (current === null || current === index) return null;
      return current > index ? current - 1 : current;
    });
    setPendingDelete(null);
    if (target !== undefined)
      toast.info(`Removed "${getTitle(target)}". Click Save Changes to publish.`);
  };

  const pendingItem = pendingDelete === null ? undefined : items[pendingDelete];

  return {
    ...editor,
    expandedIndex,
    setExpanded,
    addEntry,
    moveEntry,
    duplicateEntry,
    requestDelete,
    cancelDelete,
    confirmDelete,
    /** Title of the entry waiting for delete confirmation, or null when no dialog is open. */
    pendingDeleteTitle: pendingItem === undefined ? null : getTitle(pendingItem),
  };
}
