"use client";

import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (event?: React.MouseEvent) => void;
}

type DocWithTransition = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

const ThemeContext = createContext<ThemeContextValue>({ theme: "dark", toggleTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const saved = (localStorage.getItem("theme") as Theme) || "dark";
    setTheme(saved);
  }, []);

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  const toggleTheme = (event?: React.MouseEvent) => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const doc = document as DocWithTransition;

    const isAppearanceTransition =
      Boolean(doc.startViewTransition) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      Boolean(event);

    if (!isAppearanceTransition) {
      setTheme(next);
      localStorage.setItem("theme", next);
      return;
    }

    const x = event!.clientX;
    const y = event!.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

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
