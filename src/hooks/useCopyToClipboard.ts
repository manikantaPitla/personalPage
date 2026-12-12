"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function useCopyToClipboard(resetDelayMs = 2000) {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const copy = async (text: string, key = "default", successToast?: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        if (successToast) {
            toast.success(successToast);
        }
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopiedKey(null), resetDelayMs);
    };

    return { copiedKey, copy };
}
