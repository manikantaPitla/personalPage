"use client";

import { useState, useEffect } from "react";
import Logo from "@/components/ui/Logo";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ITEMS } from "@/data/navigation";
import type { SiteSectionsVisibility } from "@/features/portfolio/types";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { trackEvent } from "@/lib/analytics";

interface NavbarProps {
    name: string;
    logoText?: string;
    navCtaLabel: string;
    sections: SiteSectionsVisibility;
}

export default function Navbar({ name, logoText, navCtaLabel, sections }: NavbarProps) {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const visibleNavItems = NAV_ITEMS.filter((item) => {
        const key = item.href.replace("#", "") as keyof SiteSectionsVisibility;
        return sections[key];
    });

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const scrollTo = (href: string, label?: string) => {
        if (label) {
            trackEvent({ name: "nav_link_click", params: { section: label } });
        }
        setMenuOpen(false);
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    };

    const handleLetsTalkClick = (e: React.MouseEvent) => {
        e.preventDefault();
        trackEvent({ name: "nav_cta_click", params: { label: navCtaLabel } });
        setMenuOpen(false);
        const targetElement = document.getElementById("contact-form") || document.getElementById("contact");
        const firstInput = document.getElementById("name") as HTMLInputElement | null;

        if (targetElement) {
            targetElement.scrollIntoView({ behavior: "smooth" });
        }

        if (firstInput) {
            firstInput.focus({ preventScroll: true });
            setTimeout(() => {
                firstInput.focus();
            }, 500);
        }
    };

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "py-3 bg-background/80 backdrop-blur-md" : "py-5 bg-transparent"}`}
            >
                <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
                    {/* Logo */}
                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="flex items-center gap-2 no-underline"
                    >
                        <Logo logoText={logoText} name={name} size="md" />
                    </a>

                    {/* Desktop nav */}
                    <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
                        {visibleNavItems.map((item) => (
                            <a
                                key={item.label}
                                href={item.href}
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollTo(item.href, item.label);
                                }}
                                className="text-text-muted hover:text-foreground text-sm font-medium px-3 py-2 hover:bg-foreground/5 transition-colors duration-200 no-underline"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    {/* Right */}
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <a
                            href="#contact-form"
                            onClick={handleLetsTalkClick}
                            id="nav-hire-btn"
                            className="hidden sm:flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-semibold px-4 py-2 transition-colors duration-200 no-underline cursor-pointer"
                        >
                            {navCtaLabel}
                        </a>
                        <button
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            onClick={() => setMenuOpen((v) => !v)}
                            className="md:hidden flex items-center justify-center w-9 h-9 border border-border-custom bg-surface text-foreground cursor-pointer"
                        >
                            {menuOpen ? <X size={16} /> : <Menu size={16} />}
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile Menu - Floating Card with Backdrop */}
            <AnimatePresence>
                {menuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMenuOpen(false)}
                            className="fixed inset-0 z-40 bg-background/40 backdrop-blur-sm md:hidden"
                        />
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                            className="fixed top-[72px] inset-x-4 z-50 bg-surface border border-border-custom p-5 flex flex-col gap-4 shadow-2xl md:hidden"
                        >
                            <div className="flex flex-col gap-1">
                                {visibleNavItems.map((item) => (
                                    <a
                                        key={item.label}
                                        href={item.href}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            scrollTo(item.href, item.label);
                                        }}
                                        className="text-base font-medium text-text-muted hover:text-accent hover:bg-foreground/5 transition-all duration-200 py-3 px-4 flex items-center justify-between group no-underline"
                                    >
                                        {item.label}
                                        <span className="text-accent opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
                                            &rarr;
                                        </span>
                                    </a>
                                ))}
                            </div>
                            <a
                                href="#contact-form"
                                onClick={handleLetsTalkClick}
                                className="w-full text-center bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-sm py-3.5 transition-colors duration-200 no-underline shadow-md shadow-accent/15 cursor-pointer"
                            >
                                {navCtaLabel}
                            </a>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
