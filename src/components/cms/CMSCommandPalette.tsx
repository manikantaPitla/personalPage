"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { ExternalLink, LogOut, Moon, Search, Sun } from "lucide-react";
import PaletteItem from "@/components/cms/palette/PaletteItem";
import { CMS_NAV_ITEMS } from "@/components/cms/nav";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { useTheme } from "@/components/ui/ThemeProvider";

const GROUP_HEADING =
  "px-1 py-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-muted";

export function CMSCommandPalette() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = (action: () => void | Promise<void>) => () => {
    setOpen(false);
    void action();
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/cms/login");
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 items-center gap-2 rounded-lg border border-border-custom bg-surface px-2.5 text-[13px] text-text-muted shadow-[var(--shadow-card)] transition-colors hover:bg-surface-elevated hover:text-foreground cursor-pointer sm:w-56"
        aria-label="Search CMS pages (⌘K)"
      >
        <Search size={13} />
        <span className="hidden flex-1 text-left sm:inline">Search…</span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center rounded border border-border-custom bg-background px-1.5 text-[10px] font-medium text-text-muted sm:inline-flex">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-xl overflow-hidden rounded-xl border-border-custom bg-surface p-0 [&>button:last-child]:hidden"
          aria-describedby={undefined}
        >
          <Command className="flex w-full flex-col bg-surface text-foreground">
            <div className="flex items-center gap-3 border-b border-border-custom px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-text-muted" />
              <Command.Input
                placeholder="Search pages and actions"
                className="flex-1 border-none bg-transparent text-sm text-foreground outline-none placeholder:text-text-muted/60 focus:ring-0"
              />
              <kbd className="hidden rounded border border-border-custom bg-surface-elevated px-1.5 py-0.5 text-[10px] text-text-muted sm:inline-flex">
                Esc
              </kbd>
            </div>

            <Command.List className="max-h-80 overflow-y-auto p-1.5">
              <Command.Empty className="py-8 text-center text-[13px] text-text-muted">
                Nothing matches your search.
              </Command.Empty>

              <Command.Group heading="Go to" className={GROUP_HEADING}>
                {CMS_NAV_ITEMS.map((item) => (
                  <PaletteItem
                    key={item.href}
                    value={`${item.label} ${item.description}`}
                    label={item.label}
                    description={item.description}
                    icon={item.icon}
                    onSelect={run(() => router.push(item.href))}
                  />
                ))}
              </Command.Group>

              <Command.Group heading="Actions" className={GROUP_HEADING}>
                <PaletteItem
                  value="view public site live website"
                  label="View live site"
                  description="Open your portfolio in a new tab"
                  icon={ExternalLink}
                  onSelect={run(() => {
                    window.open("/", "_blank");
                  })}
                />
                <PaletteItem
                  value="toggle theme dark light mode"
                  label="Switch theme"
                  description={`Currently ${theme}. Switch to ${theme === "dark" ? "light" : "dark"}.`}
                  icon={theme === "dark" ? Sun : Moon}
                  onSelect={run(toggleTheme)}
                />
                <PaletteItem
                  value="logout sign out"
                  label="Sign out"
                  description="End your CMS session"
                  icon={LogOut}
                  tone="danger"
                  onSelect={run(logout)}
                />
              </Command.Group>
            </Command.List>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
