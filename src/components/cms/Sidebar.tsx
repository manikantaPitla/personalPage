"use client";

import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    User,
    Sparkles,
    BookOpen,
    MessageSquare,
    Briefcase,
    GraduationCap,
    Wrench,
    FolderKanban,
    Images,
    FileText,
    Settings,
    ExternalLink,
    LogOut,
    PanelLeftClose,
    PanelLeft,
    X,
} from "lucide-react";
import { useAuth } from "@/components/cms/AuthProvider";
import { useSidebar } from "@/components/cms/SidebarContext";

const NAV_ITEMS = [
    { label: "Dashboard", href: "/cms", icon: LayoutDashboard },
    { label: "Profile", href: "/cms/profile", icon: User },
    { label: "Hero", href: "/cms/hero", icon: Sparkles },
    { label: "About", href: "/cms/about", icon: BookOpen },
    { label: "Contact", href: "/cms/contact", icon: MessageSquare },
    { label: "Experience", href: "/cms/experience", icon: Briefcase },
    { label: "Education", href: "/cms/education", icon: GraduationCap },
    { label: "Skills", href: "/cms/skills", icon: Wrench },
    { label: "Projects", href: "/cms/projects", icon: FolderKanban },
    { label: "Media Library", href: "/cms/media", icon: Images },
    { label: "Templates", href: "/cms/templates", icon: FileText },
    { label: "Settings", href: "/cms/settings", icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { logout } = useAuth();
    const { collapsed, toggleCollapse, mobileOpen, closeMobile } = useSidebar();

    const isActive = (href: string) => {
        if (href === "/cms") return pathname === "/cms";
        return pathname.startsWith(href);
    };

    return (
        <>
            {/* ───────────────────────────────────────────────────────────── */}
            {/* ── 1. DESKTOP SIDEBAR (Visible only on md: screens and up) ── */}
            {/* ───────────────────────────────────────────────────────────── */}
            <motion.aside
                initial={false}
                animate={{ width: collapsed ? 64 : 240 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="hidden md:flex h-screen sticky top-0 flex-col bg-surface border-r border-border-custom z-40 overflow-hidden flex-shrink-0"
            >
                {/* Header */}
                <div
                    className={`flex items-center h-16 border-b border-border-custom flex-shrink-0 transition-all duration-200 ${
                        collapsed ? "justify-center px-0" : "justify-between px-4"
                    }`}
                >
                    <AnimatePresence mode="wait" initial={false}>
                        {collapsed ? (
                            <motion.button
                                key="collapsed-btn"
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ duration: 0.15 }}
                                onClick={toggleCollapse}
                                className="w-10 h-10 flex items-center justify-center text-text-muted hover:text-accent hover:bg-accent-soft rounded-lg transition-colors duration-200 cursor-pointer"
                                aria-label="Expand sidebar"
                                title="Expand sidebar"
                            >
                                <PanelLeft size={18} />
                            </motion.button>
                        ) : (
                            <motion.div
                                key="expanded-header"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="flex items-center justify-between w-full"
                            >
                                <Link href="/cms" className="flex items-center gap-2.5 no-underline overflow-hidden">
                                    <Logo logoText="MP" size="sm" />
                                </Link>
                                <button
                                    onClick={toggleCollapse}
                                    className="w-8 h-8 flex items-center justify-center text-text-muted hover:text-foreground hover:bg-foreground/5 rounded-md transition-colors duration-200 flex-shrink-0 cursor-pointer"
                                    aria-label="Collapse sidebar"
                                    title="Collapse sidebar"
                                >
                                    <PanelLeftClose size={16} />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Navigation */}
                <nav className={`flex-1 flex flex-col gap-1.5 py-3 overflow-y-auto ${collapsed ? "px-2 items-center" : "px-3"}`}>
                    {NAV_ITEMS.map((item) => {
                        const active = isActive(item.href);
                        const Icon = item.icon;
                        return (
                            <motion.div key={item.href} whileTap={{ scale: 0.98 }} className={collapsed ? "w-10 h-10" : "w-full"}>
                                <Link
                                    href={item.href}
                                    title={collapsed ? item.label : undefined}
                                    className={`relative flex items-center rounded-lg text-sm font-medium no-underline transition-colors duration-200 group ${
                                        collapsed ? "w-10 h-10 justify-center p-0" : "w-full gap-3 px-3 py-2.5"
                                    } ${active ? "text-accent" : "text-text-muted hover:text-foreground hover:bg-foreground/5"}`}
                                >
                                    {active && (
                                        <motion.div
                                            layoutId="cmsDesktopActivePill"
                                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                            className="absolute inset-0 bg-accent-soft rounded-lg -z-10"
                                        />
                                    )}
                                    <Icon
                                        size={18}
                                        className={`flex-shrink-0 ${active ? "text-accent" : "text-text-muted group-hover:text-foreground"} transition-colors duration-200`}
                                    />
                                    <AnimatePresence initial={false}>
                                        {!collapsed && (
                                            <motion.span
                                                initial={{ opacity: 0, x: -6 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -6 }}
                                                transition={{ duration: 0.15, ease: "easeOut" }}
                                                className="whitespace-nowrap overflow-hidden font-medium"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </Link>
                            </motion.div>
                        );
                    })}
                </nav>

                {/* Bottom actions */}
                <div className={`flex flex-col gap-1.5 py-3 border-t border-border-custom flex-shrink-0 ${collapsed ? "px-2 items-center" : "px-3"}`}>
                    <motion.div whileTap={{ scale: 0.98 }} className={collapsed ? "w-10 h-10" : "w-full"}>
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            title={collapsed ? "View Site" : undefined}
                            className={`flex items-center rounded-lg text-sm font-medium text-text-muted hover:text-foreground hover:bg-foreground/5 no-underline transition-colors duration-200 group ${
                                collapsed ? "w-10 h-10 justify-center p-0" : "w-full gap-3 px-3 py-2.5"
                            }`}
                        >
                            <ExternalLink size={18} className="flex-shrink-0 text-text-muted group-hover:text-foreground transition-colors duration-200" />
                            <AnimatePresence initial={false}>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -6 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -6 }}
                                        transition={{ duration: 0.15, ease: "easeOut" }}
                                        className="whitespace-nowrap overflow-hidden font-medium"
                                    >
                                        View Site
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </a>
                    </motion.div>
                    <motion.div whileTap={{ scale: 0.98 }} className={collapsed ? "w-10 h-10" : "w-full"}>
                        <button
                            onClick={logout}
                            title={collapsed ? "Logout" : undefined}
                            className={`flex items-center rounded-lg text-sm font-medium text-text-muted hover:text-red-500 hover:bg-red-500/5 no-underline transition-colors duration-200 group cursor-pointer ${
                                collapsed ? "w-10 h-10 justify-center p-0" : "w-full gap-3 px-3 py-2.5"
                            }`}
                        >
                            <LogOut size={18} className="flex-shrink-0 text-text-muted group-hover:text-red-500 transition-colors duration-200" />
                            <AnimatePresence initial={false}>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -6 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -6 }}
                                        transition={{ duration: 0.15, ease: "easeOut" }}
                                        className="whitespace-nowrap overflow-hidden font-medium"
                                    >
                                        Logout
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>
                    </motion.div>
                </div>
            </motion.aside>

            {/* ───────────────────────────────────────────────────────────── */}
            {/* ── 2. MOBILE DRAWER OVERLAY (Visible only on < md screens) ── */}
            {/* ───────────────────────────────────────────────────────────── */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeMobile}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                        />

                        {/* Slide-out Drawer */}
                        <motion.aside
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 280 }}
                            className="fixed inset-y-0 left-0 w-72 max-w-[82vw] bg-surface border-r border-border-custom z-50 flex flex-col shadow-2xl md:hidden"
                        >
                            {/* Drawer Header */}
                            <div className="flex items-center justify-between h-16 px-4 border-b border-border-custom flex-shrink-0">
                                <Link href="/cms" onClick={closeMobile} className="flex items-center gap-2.5 no-underline">
                                    <Logo logoText="MP" size="sm" />
                                </Link>
                                <button
                                    onClick={closeMobile}
                                    className="w-8 h-8 flex items-center justify-center text-text-muted hover:text-foreground hover:bg-foreground/5 rounded-md transition-colors"
                                    aria-label="Close menu"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Drawer Navigation */}
                            <nav className="flex-1 flex flex-col gap-1.5 p-3 overflow-y-auto">
                                {NAV_ITEMS.map((item) => {
                                    const active = isActive(item.href);
                                    const Icon = item.icon;
                                    return (
                                        <motion.div key={item.href} whileTap={{ scale: 0.98 }}>
                                            <Link
                                                href={item.href}
                                                onClick={closeMobile}
                                                className={`relative flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium no-underline transition-colors ${
                                                    active ? "text-accent bg-accent-soft" : "text-text-muted hover:text-foreground hover:bg-foreground/5"
                                                }`}
                                            >
                                                <Icon size={18} className={`flex-shrink-0 ${active ? "text-accent" : "text-text-muted"}`} />
                                                <span>{item.label}</span>
                                            </Link>
                                        </motion.div>
                                    );
                                })}
                            </nav>

                            {/* Drawer Bottom Actions */}
                            <div className="flex flex-col gap-1.5 p-3 border-t border-border-custom flex-shrink-0">
                                <motion.div whileTap={{ scale: 0.98 }}>
                                    <a
                                        href="/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:text-foreground hover:bg-foreground/5 no-underline transition-colors"
                                    >
                                        <ExternalLink size={18} />
                                        <span>View Site</span>
                                    </a>
                                </motion.div>
                                <motion.div whileTap={{ scale: 0.98 }}>
                                    <button
                                        onClick={() => {
                                            closeMobile();
                                            logout();
                                        }}
                                        className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:text-red-500 hover:bg-red-500/5 no-underline transition-colors cursor-pointer w-full text-left"
                                    >
                                        <LogOut size={18} />
                                        <span>Logout</span>
                                    </button>
                                </motion.div>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
