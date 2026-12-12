"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { CMSCommandPalette } from "@/components/cms/CMSCommandPalette";
import { useSidebar } from "@/components/cms/SidebarContext";

const ROUTE_TITLES: Record<string, string> = {
    "/cms": "Dashboard",
    "/cms/profile": "Profile",
    "/cms/hero": "Hero",
    "/cms/about": "About",
    "/cms/experience": "Experience",
    "/cms/education": "Education",
    "/cms/skills": "Skills",
    "/cms/projects": "Projects",
    "/cms/contact": "Contact",
    "/cms/media": "Media Library",
    "/cms/settings": "Settings",
};

function getRouteTitle(pathname: string): string {
    if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
    const segment = pathname.split("/").filter(Boolean).pop();
    if (!segment || segment === "cms") return "Dashboard";
    return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export default function Topbar() {
    const pathname = usePathname();
    const title = getRouteTitle(pathname);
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

                <span className="font-mono text-xs text-text-muted tracking-widest uppercase">CMS</span>
                <span className="text-border-custom">/</span>
                <span className="text-sm font-semibold text-foreground truncate max-w-[160px] sm:max-w-none">{title}</span>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 sm:gap-3">
                <CMSCommandPalette />
                <ThemeToggle />
            </div>
        </header>
    );
}
