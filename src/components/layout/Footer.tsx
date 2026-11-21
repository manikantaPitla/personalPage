"use client";

import Image from "next/image";

interface FooterProps {
  name: string;
  footerNote: string;
}

export default function Footer({ name, footerNote }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border-custom py-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center justify-center gap-4">
        {/* Logo */}
        <Image
          src="/logo-white.svg"
          alt={name}
          width={120}
          height={32}
          style={{ width: "auto" }}
          className="h-8 hidden dark:block"
        />
        <Image
          src="/logo-dark.svg"
          alt={name}
          width={120}
          height={32}
          style={{ width: "auto" }}
          className="h-8 block dark:hidden"
        />

        {/* Copyright */}
        <p className="text-text-muted text-xs flex items-center gap-1.5 flex-wrap justify-center">
          © {year} {name} {footerNote}
        </p>
      </div>
    </footer>
  );
}
