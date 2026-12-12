"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { trackEvent } from "@/lib/analytics";

const emptySubscribe = () => () => {};

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const mounted = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );

    return (
        <button
            onClick={(e) => {
                const nextTheme = theme === "dark" ? "light" : "dark";
                toggleTheme(e);
                trackEvent({ name: "theme_toggle", params: { theme: nextTheme } });
            }}
            aria-label="Toggle theme"
            className="flex items-center justify-center w-9 h-9 rounded-full border border-border-custom bg-surface text-text-muted hover:border-accent hover:text-accent transition-colors duration-200 cursor-pointer"
        >
            {!mounted ? <span className="w-[15px] h-[15px] inline-block" /> : theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
    );
}
