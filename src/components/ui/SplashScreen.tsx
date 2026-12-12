"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TERMINAL_LINES = [
    "> initializing environment...",
    "> fetching dependencies...",
    "> compiling assets...",
    "> mounting <portfolio />...",
    "> system ready. welcome.",
];

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
    const [isVisible, setIsVisible] = useState(true);
    const [lines, setLines] = useState<string[]>([]);

    useEffect(() => {
        let currentLineIndex = 0;

        const interval = setInterval(() => {
            setLines((prev) => [...prev, TERMINAL_LINES[currentLineIndex]]);
            currentLineIndex++;

            if (currentLineIndex >= TERMINAL_LINES.length) {
                clearInterval(interval);

                // Pause briefly before smooth fade dissolve
                setTimeout(() => {
                    setIsVisible(false);
                }, 600);
            }
        }, 320);

        return () => clearInterval(interval);
    }, []);

    return (
        <AnimatePresence onExitComplete={onComplete}>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    className="fixed inset-0 z-[9999] flex flex-col bg-background font-mono p-8 sm:p-16 transition-colors duration-200"
                >
                    {/* Subtle background accent glow matching theme */}
                    <div
                        aria-hidden
                        className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none opacity-60"
                        style={{
                            background: "radial-gradient(ellipse at top right, var(--accent-glow) 0%, transparent 70%)",
                        }}
                    />
                    <div className="max-w-4xl w-full mx-auto flex flex-col gap-3 text-sm sm:text-base text-accent md:mt-20 relative z-10">
                        {lines.map((line, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.15 }}
                                className="flex items-center"
                            >
                                {line}
                            </motion.div>
                        ))}

                        <div className="flex items-center h-6">
                            <motion.div
                                animate={{ opacity: [1, 0] }}
                                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                                className="w-2.5 h-5 bg-accent"
                            />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
