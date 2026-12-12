"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import CMSHeader, { type CMSHeaderProps } from "./CMSHeader";

export interface CMSPageLayoutProps extends CMSHeaderProps {
    children: ReactNode;
    containerClassName?: string;
}

const pageVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            duration: 0.35,
            ease: "easeOut",
        },
    },
};

/**
 * Unified, reusable page wrapper for CMS dashboard sections.
 * Guarantees consistent typography, max container widths, action headers,
 * and smooth, fluid fade transitions across the dashboard.
 */
export default function CMSPageLayout({ children, containerClassName = "", ...headerProps }: CMSPageLayoutProps) {
    return (
        <motion.div variants={pageVariants} initial="hidden" animate="visible" className={`max-w-6xl mx-auto space-y-6 pb-12 ${containerClassName}`}>
            <CMSHeader {...headerProps} />
            <div className="space-y-6">{children}</div>
        </motion.div>
    );
}
