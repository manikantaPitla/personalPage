import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200 relative overflow-hidden">
      {/* Background glow */}
      <div
        aria-hidden
        className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at top right, var(--accent-glow) 0%, transparent 65%)",
        }}
      />

      {/* Header with logo and theme toggle */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <Image
            src="/logo-white.svg"
            alt="Manikanta Pitla Logo"
            width={120}
            height={40}
            style={{ width: "auto" }}
            className="h-10 hidden dark:block"
          />
          <Image
            src="/logo-dark.svg"
            alt="Manikanta Pitla Logo"
            width={120}
            height={40}
            style={{ width: "auto" }}
            className="h-10 block dark:hidden"
          />
        </Link>
        <ThemeToggle />
      </header>

      {/* Main 404 Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 z-10">
        <div className="max-w-md mx-auto flex flex-col items-center">
          <span className="font-mono text-xs font-semibold tracking-widest uppercase text-accent mb-4 px-3 py-1 rounded-full bg-accent-soft border border-accent/25">
            404 — Page Not Found
          </span>

          <h1 className="text-6xl sm:text-7xl font-bold tracking-tighter mb-4 text-foreground">
            Lost in <span className="text-accent">space?</span>
          </h1>

          <p className="text-text-muted text-base leading-relaxed mb-8">
            The page you are looking for doesn&apos;t exist, was removed, or is temporarily unavailable.
          </p>

          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-sm px-6 py-3 transition-all duration-200 no-underline shadow-md shadow-accent/15 hover:shadow-lg hover:shadow-accent/25 hover:-translate-y-0.5"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full py-6 text-center text-xs font-mono text-text-muted border-t border-border-custom z-10">
        © {new Date().getFullYear()} {PORTFOLIO_DATA.name}
      </footer>
    </div>
  );
}

