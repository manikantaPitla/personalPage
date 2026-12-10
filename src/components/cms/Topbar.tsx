"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, ExternalLink, Menu } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { CMSCommandPalette } from "@/components/cms/CMSCommandPalette";
import { useSidebar } from "@/components/cms/SidebarContext";
import { getNavGroupLabel, getNavItem } from "@/components/cms/nav";
import IconButton from "@/components/cms/ui/IconButton";
import { buttonStyles } from "@/components/cms/ui/Button";

export default function Topbar() {
  const pathname = usePathname();
  const { toggleMobile } = useSidebar();
  const page = getNavItem(pathname)?.label ?? "Dashboard";
  const group = getNavGroupLabel(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 flex-shrink-0 items-center justify-between gap-3 border-b border-border-custom bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton
          label="Open navigation"
          icon={<Menu size={18} />}
          onClick={toggleMobile}
          className="-ml-1.5 md:hidden"
        />
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
          {group && (
            <>
              <span className="hidden text-text-muted sm:inline">{group}</span>
              <ChevronRight size={13} className="hidden text-text-muted/60 sm:inline" aria-hidden />
            </>
          )}
          <span className="truncate font-medium text-foreground">{page}</span>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <CMSCommandPalette />
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonStyles("secondary", "md")} hidden lg:inline-flex`}
        >
          <ExternalLink size={13} />
          View site
        </a>
        <ThemeToggle />
      </div>
    </header>
  );
}
