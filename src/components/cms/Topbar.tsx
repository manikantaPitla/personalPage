"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useSidebar } from "@/components/cms/SidebarContext";

const ROUTE_TITLES: Record<string, string> = {
  "/cms": "Dashboard",
  "/cms/profile": "Profile",
  "/cms/experience": "Experience",
  "/cms/education": "Education",
  "/cms/skills": "Skills",
  "/cms/projects": "Projects",
  "/cms/settings": "Settings",
};

export default function Topbar() {
  const pathname = usePathname();
  const title = ROUTE_TITLES[pathname] || "CMS";
  const { toggleMobile } = useSidebar();

  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-border-custom bg-surface/50 backdrop-blur-sm sticky top-0 z-30 flex-shrink-0">
      {/* Left: Mobile hamburger + Breadcrumb */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={toggleMobile}
          className="p-1.5 -ml-1 text-text-muted hover:text-foreground hover:bg-foreground/5 rounded-lg md:hidden transition-colors cursor-pointer"
          aria-label="Open mobile navigation"
        >
          <Menu size={20} />
        </button>

        <span className="font-mono text-xs text-text-muted tracking-widest uppercase">
          CMS
        </span>
        <span className="text-border-custom">/</span>
        <span className="text-sm font-semibold text-foreground truncate max-w-[160px] sm:max-w-none">
          {title}
        </span>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        <ThemeToggle />
      </div>
    </header>
  );
}
