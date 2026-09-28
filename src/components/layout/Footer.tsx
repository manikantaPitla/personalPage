"use client";

import Image from "next/image";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export default function Footer() {
  const year = new Date().getFullYear();
  const { name, contact } = PORTFOLIO_DATA;

  return (
    <footer className="border-t border-border-custom py-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center justify-center gap-4">
        {/* Logo */}
          <Image
            src="/logo-white.svg"
            alt={PORTFOLIO_DATA.name}
            width={120}
            height={32}
            style={{ width: "auto" }}
            className="h-8 hidden dark:block"
          />
          <Image
            src="/logo-dark.svg"
            alt={PORTFOLIO_DATA.name}
            width={120}
            height={32}
            style={{ width: "auto" }}
            className="h-8 block dark:hidden"
          />

        {/* Copyright */}
        <p className="text-text-muted text-xs flex items-center gap-1.5 flex-wrap justify-center">
          © {year} {name} {contact.footerNote}
        </p>
      </div>
    </footer>
  );
}
