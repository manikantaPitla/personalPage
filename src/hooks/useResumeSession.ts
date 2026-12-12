"use client";

import { useState, useCallback, useRef, useSyncExternalStore } from "react";
import type { ResumeData } from "@/types/resume";

const SESSION_KEY = "resume_builder_data";

const EMPTY_RESUME: ResumeData = {
    personal: {
        fullName: "",
        title: "",
        email: "",
        phone: "",
        location: "",
        website: "",
        linkedin: "",
        github: "",
        summary: "",
    },
    experience: [],
    education: [],
    skillGroups: [],
    projects: [],
    selectedTemplateSlug: "",
    accentOverride: "",
};

const emptySubscribe = () => () => {};

function readSession(): ResumeData {
    if (typeof window === "undefined") return EMPTY_RESUME;
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return EMPTY_RESUME;
        return { ...EMPTY_RESUME, ...JSON.parse(raw) };
    } catch {
        return EMPTY_RESUME;
    }
}

function writeSession(data: ResumeData) {
    try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } catch {
        // sessionStorage unavailable (private browsing quota, etc.) — silently ignore
    }
}

export function useResumeSession() {
    const hydrated = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
    const [data, setDataState] = useState<ResumeData>(readSession);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const setData = useCallback((updater: ResumeData | ((prev: ResumeData) => ResumeData)) => {
        setDataState((prev) => {
            const next = typeof updater === "function" ? updater(prev) : updater;

            // Debounced write — avoids hammering sessionStorage on every keystroke
            if (debounceRef.current) clearTimeout(debounceRef.current);
            debounceRef.current = setTimeout(() => writeSession(next), 300);

            return next;
        });
    }, []);

    const clearSession = useCallback(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        sessionStorage.removeItem(SESSION_KEY);
        setDataState(EMPTY_RESUME);
    }, []);

    return { data: hydrated ? data : EMPTY_RESUME, setData, clearSession, hydrated };
}
