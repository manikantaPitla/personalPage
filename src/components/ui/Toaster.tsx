"use client";

import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "./ThemeProvider";

export function Toaster() {
    const { theme } = useTheme();

    return (
        <SonnerToaster
            theme={theme as "light" | "dark"}
            className="toaster group"
            toastOptions={{
                classNames: {
                    toast: "group toast group-[.toaster]:bg-surface group-[.toaster]:text-foreground group-[.toaster]:border-border-custom group-[.toaster]:shadow-2xl group-[.toaster]:rounded-xl font-sans",
                    description: "group-[.toast]:text-text-muted text-xs",
                    actionButton: "group-[.toast]:bg-accent group-[.toast]:text-text-inverse font-semibold text-xs",
                    cancelButton: "group-[.toast]:bg-surface group-[.toast]:text-text-muted border border-border-custom text-xs",
                },
            }}
            position="bottom-right"
            richColors
            closeButton
        />
    );
}
