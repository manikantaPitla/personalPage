"use client";

import { useCallback, useMemo, useState } from "react";

export function stableSerialize(value: unknown): string {
    if (value === null || typeof value !== "object") {
        return JSON.stringify(value);
    }

    if (Array.isArray(value)) {
        return `[${value.map((item) => stableSerialize(item)).join(",")}]`;
    }

    const record = value as Record<string, unknown>;
    const sortedKeys = Object.keys(record).sort();
    const entries = sortedKeys.map((key) => `${JSON.stringify(key)}:${stableSerialize(record[key])}`);
    return `{${entries.join(",")}}`;
}

export function useDirtyState<T>(currentValue: T) {
    const [baselineSnapshot, setBaselineSnapshot] = useState<string>(() => stableSerialize(currentValue));
    const currentSnapshot = useMemo(() => stableSerialize(currentValue), [currentValue]);
    const isDirty = currentSnapshot !== baselineSnapshot;

    const markSaved = useCallback(
        (savedValue?: T) => {
            setBaselineSnapshot(stableSerialize(savedValue !== undefined ? savedValue : currentValue));
        },
        [currentValue]
    );

    return { isDirty, markSaved };
}
