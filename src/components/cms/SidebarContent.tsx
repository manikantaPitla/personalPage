"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { useAuth } from "@/components/cms/AuthProvider";
import { CMS_NAV_GROUPS, isNavActive } from "@/components/cms/nav";
import { SidebarRowContent, sidebarRowStyles } from "@/components/cms/SidebarLink";

interface SidebarContentProps {
  collapsed: boolean;
  /** Collapse or close button, shown in the brand row. */
  headerAction: ReactNode;
  onNavigate?: () => void;
}

/** Brand, grouped navigation and account actions. Used by both the desktop sidebar and the mobile drawer. */
export default function SidebarContent({
  collapsed,
  headerAction,
  onNavigate,
}: SidebarContentProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div
        className={`flex h-14 flex-shrink-0 items-center border-b border-border-custom ${
          collapsed ? "justify-center" : "justify-between pl-4 pr-2"
        }`}
      >
        {!collapsed && (
          <Link href="/cms" onClick={onNavigate} className="flex items-center no-underline">
            <Image
              src="/logo-white.svg"
              alt="Dashboard home"
              width={90}
              height={28}
              style={{ width: "auto" }}
              className="hidden h-6 dark:block"
            />
            <Image
              src="/logo-dark.svg"
              alt="Dashboard home"
              width={90}
              height={28}
              style={{ width: "auto" }}
              className="block h-6 dark:hidden"
            />
          </Link>
        )}
        {headerAction}
      </div>

      {/* Navigation */}
      <nav
        aria-label="CMS"
        className={`flex flex-1 flex-col gap-4 overflow-y-auto py-3 ${collapsed ? "px-2" : "px-3"}`}
      >
        {CMS_NAV_GROUPS.map((group, index) => (
          <div key={group.label ?? `group-${index}`} className="flex flex-col gap-0.5">
            {group.label &&
              (collapsed ? (
                <div className="mx-2 mb-1 h-px bg-border-custom" aria-hidden />
              ) : (
                <p className="mb-1 px-2.5 text-xs font-medium text-text-muted/80">{group.label}</p>
              ))}
            {group.items.map((item) => {
              const active = isNavActive(item.href, pathname);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={sidebarRowStyles(active, collapsed)}
                >
                  <SidebarRowContent
                    icon={<Icon size={17} />}
                    label={item.label}
                    collapsed={collapsed}
                  />
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Account */}
      <div
        className={`flex flex-shrink-0 flex-col gap-0.5 border-t border-border-custom py-3 ${
          collapsed ? "px-2" : "px-3"
        }`}
      >
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? "View site" : undefined}
          className={sidebarRowStyles(false, collapsed)}
        >
          <SidebarRowContent
            icon={<ExternalLink size={17} />}
            label="View site"
            collapsed={collapsed}
          />
        </a>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            void logout();
          }}
          title={collapsed ? "Sign out" : undefined}
          className={sidebarRowStyles(false, collapsed, "danger")}
        >
          <SidebarRowContent icon={<LogOut size={17} />} label="Sign out" collapsed={collapsed} />
        </button>
      </div>
    </div>
  );
}
