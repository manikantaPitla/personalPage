"use client";

import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "dark" | "light";

interface ThemeContextValue {
    theme: Theme;
    toggleTheme: (event?: React.MouseEvent) => void;
}

interface ThemeProviderProps {
    children: ReactNode;
    /** Default theme from DB — only used if the user has no stored preference */
    defaultTheme?: "dark" | "light" | "system";
    /** Compiled CSS string for localStorage caching */
    appearanceCss?: string;
    /** Version key for cache invalidation */
    appearanceVersion?: string;
}

type DocWithTransition = Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

const ThemeContext = createContext<ThemeContextValue>({ theme: "dark", toggleTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children, defaultTheme = "dark", appearanceCss, appearanceVersion }: ThemeProviderProps) {
    const getSystemTheme = (): Theme => (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

    const resolvedDefault: Theme = defaultTheme === "system" ? getSystemTheme() : defaultTheme;
    const [theme, setTheme] = useState<Theme>(resolvedDefault);

    useEffect(() => {
        let active = true;
        queueMicrotask(() => {
            if (!active) return;
            const stored = localStorage.getItem("theme");
            if (stored === "dark" || stored === "light") {
                setTheme(stored);
            } else if (stored === "system" || defaultTheme === "system") {
                setTheme(getSystemTheme());
                if (!stored) localStorage.setItem("theme", "system");
            } else {
                setTheme(resolvedDefault);
                localStorage.setItem("theme", resolvedDefault);
            }
        });

        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleMediaChange = (e: MediaQueryListEvent) => {
            const current = localStorage.getItem("theme");
            if (current === "system" || (!current && defaultTheme === "system")) {
                setTheme(e.matches ? "dark" : "light");
            }
        };
        mediaQuery.addEventListener("change", handleMediaChange);

        return () => {
            active = false;
            mediaQuery.removeEventListener("change", handleMediaChange);
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!appearanceCss || !appearanceVersion) return;
        try {
            const cached = JSON.parse(localStorage.getItem("appearance_cache") || "{}");
            if (cached.version !== appearanceVersion) {
                localStorage.setItem("appearance_cache", JSON.stringify({ version: appearanceVersion, css: appearanceCss }));
            }
        } catch {}
    }, [appearanceCss, appearanceVersion]);

    useEffect(() => {
        document.documentElement.className = theme;
    }, [theme]);

    const toggleTheme = (event?: React.MouseEvent) => {
        const next: Theme = theme === "dark" ? "light" : "dark";
        const doc = document as DocWithTransition;

        const isAppearanceTransition = Boolean(doc.startViewTransition) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && Boolean(event);

        if (!isAppearanceTransition) {
            setTheme(next);
            localStorage.setItem("theme", next);
            return;
        }

        const x = event!.clientX;
        const y = event!.clientY;
        const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

        doc.startViewTransition!(() => {
            setTheme(next);
            localStorage.setItem("theme", next);
        }).ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
                { duration: 400, easing: "ease-out", pseudoElement: "::view-transition-new(root)" }
            );
        });
    };

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
