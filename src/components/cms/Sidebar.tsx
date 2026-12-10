"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PanelLeft, PanelLeftClose, X } from "lucide-react";
import IconButton from "@/components/cms/ui/IconButton";
import SidebarContent from "@/components/cms/SidebarContent";
import { useSidebar } from "@/components/cms/SidebarContext";

const EXPANDED_WIDTH = 232;
const COLLAPSED_WIDTH = 60;

export default function Sidebar() {
  const { collapsed, toggleCollapse, mobileOpen, closeMobile } = useSidebar();

  return (
    <>
      {/* Desktop */}
      <aside
        style={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
        className="sticky top-0 z-40 hidden h-screen flex-shrink-0 overflow-hidden border-r border-border-custom bg-surface transition-[width] duration-200 ease-out md:block"
      >
        <SidebarContent
          collapsed={collapsed}
          headerAction={
            <IconButton
              label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              icon={collapsed ? <PanelLeft size={17} /> : <PanelLeftClose size={17} />}
              onClick={toggleCollapse}
            />
          }
        />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobile}
              className="fixed inset-0 z-50 bg-black/50 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border-custom bg-surface shadow-[var(--shadow-lift)] md:hidden"
            >
              <SidebarContent
                collapsed={false}
                onNavigate={closeMobile}
                headerAction={
                  <IconButton label="Close menu" icon={<X size={17} />} onClick={closeMobile} />
                }
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
