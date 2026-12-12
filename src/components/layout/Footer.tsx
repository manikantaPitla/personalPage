"use client";

import Logo from "@/components/ui/Logo";

interface FooterProps {
    name: string;
    logoText?: string;
    footerNote: string;
}

export default function Footer({ name, logoText, footerNote }: FooterProps) {
    const year = new Date().getFullYear();

    return (
        <footer className="border-t border-border-custom py-8 transition-colors duration-200">
            <div className="max-w-6xl mx-auto px-6 flex flex-col items-center justify-center gap-4">
                {/* Logo */}
                <Logo logoText={logoText} name={name} size="sm" />

                {/* Copyright */}
                <p className="text-text-muted text-xs flex items-center gap-1.5 flex-wrap justify-center">
                    © {year} {name} {footerNote}
                </p>
            </div>
        </footer>
    );
}
