"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import SplashScreen from "@/components/ui/SplashScreen";

export default function SplashWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const skipSplash = pathname?.startsWith("/resume-builder") ?? false;
    const [showSplash, setShowSplash] = useState(!skipSplash);

    useEffect(() => {
        if (skipSplash) {
            document.body.style.overflow = "unset";
            return;
        }
        if (showSplash) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
    }, [showSplash, skipSplash]);

    return (
        <>
            {!skipSplash && showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
            {children}
        </>
    );
}
