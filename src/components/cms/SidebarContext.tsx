"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

interface SidebarContextValue {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    toggleCollapse: () => void;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
    toggleMobile: () => void;
    closeMobile: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
    collapsed: false,
    setCollapsed: () => {},
    toggleCollapse: () => {},
    mobileOpen: false,
    setMobileOpen: () => {},
    toggleMobile: () => {},
    closeMobile: () => {},
});

export const useSidebar = () => useContext(SidebarContext);

const SIDEBAR_KEY = "cms_sidebar_collapsed";

export function SidebarProvider({ children }: { children: ReactNode }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();
    const [prevPathname, setPrevPathname] = useState(pathname);

    if (pathname !== prevPathname) {
        setPrevPathname(pathname);
        if (mobileOpen) setMobileOpen(false);
    }

    useEffect(() => {
        let active = true;
        queueMicrotask(() => {
            if (!active) return;
            const stored = localStorage.getItem(SIDEBAR_KEY);
            if (stored === "true") setCollapsed(true);
        });
        return () => {
            active = false;
        };
    }, []);

    // Lock body scroll when mobile drawer is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [mobileOpen]);

    const toggleCollapse = () => {
        const next = !collapsed;
        setCollapsed(next);
        localStorage.setItem(SIDEBAR_KEY, String(next));
    };

    const toggleMobile = () => setMobileOpen((prev) => !prev);
    const closeMobile = () => setMobileOpen(false);

    return (
        <SidebarContext.Provider
            value={{
                collapsed,
                setCollapsed,
                toggleCollapse,
                mobileOpen,
                setMobileOpen,
                toggleMobile,
                closeMobile,
            }}
        >
            {children}
        </SidebarContext.Provider>
    );
}
