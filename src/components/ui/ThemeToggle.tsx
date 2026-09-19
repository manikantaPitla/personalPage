"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <button
      onClick={(e) => toggleTheme(e)}
      aria-label="Toggle theme"
      className="flex items-center justify-center w-9 h-9 rounded-full border border-border-custom bg-surface text-text-muted hover:border-accent hover:text-accent transition-colors duration-200 cursor-pointer"
    >
      {!mounted ? (
        <span className="w-[15px] h-[15px] inline-block" />
      ) : theme === "dark" ? (
        <Sun size={15} />
      ) : (
        <Moon size={15} />
      )}
    </button>
  );
}
