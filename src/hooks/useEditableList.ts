"use client";

import { useState } from "react";
import { useDirtyState } from "./useDirtyState";

export function useEditableList<T>(initialItems: T[]) {
    const [items, setItems] = useState<T[]>(initialItems);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
    const { isDirty, markSaved } = useDirtyState(items);

    const updateField = <K extends keyof T>(index: number, field: K, value: T[K]) => {
        setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
    };

    const addItem = (item: T, options?: { position?: "start" | "end"; expand?: boolean }) => {
        const position = options?.position ?? "start";
        const expand = options?.expand ?? true;
        setItems((prev) => {
            const next = position === "start" ? [item, ...prev] : [...prev, item];
            if (expand) {
                setEditingIndex(position === "start" ? 0 : next.length - 1);
            }
            return next;
        });
    };

    const removeItem = (index: number) => {
        setItems((prev) => prev.filter((_, i) => i !== index));
        setEditingIndex((prev) => {
            if (prev === index) return null;
            if (prev !== null && prev > index) return prev - 1;
            return prev;
        });
    };

    const duplicateItem = (index: number, clone: (source: T, currentLength: number) => T, expandCopy = false) => {
        setItems((prev) => {
            const source = prev[index];
            if (!source) return prev;
            const updated = [...prev];
            updated.splice(index + 1, 0, clone(source, prev.length));
            return updated;
        });
        if (expandCopy) {
            setEditingIndex(index + 1);
        }
    };

    const moveItem = (from: number, to: number) => {
        setItems((prev) => {
            if (to < 0 || to >= prev.length || from === to) return prev;
            const copy = [...prev];
            const [moved] = copy.splice(from, 1);
            copy.splice(to, 0, moved);
            return copy;
        });
        setEditingIndex((prev) => {
            if (prev === from) return to;
            return prev;
        });
    };

    return {
        items,
        setItems,
        editingIndex,
        setEditingIndex,
        deleteIndex,
        setDeleteIndex,
        updateField,
        addItem,
        removeItem,
        duplicateItem,
        moveItem,
        isDirty,
        markSaved,
    };
}
