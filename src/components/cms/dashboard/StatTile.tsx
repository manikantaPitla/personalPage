import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface StatTileProps {
  icon: ReactNode;
  label: string;
  value: number;
  /** Secondary line, e.g. "2 hidden". */
  detail: string;
  href: string;
}

export default function StatTile({ icon, label, value, detail, href }: StatTileProps) {
  return (
    <Link
      href={href}
      className="card group flex flex-col gap-3 p-4 no-underline transition-colors hover:border-accent/40"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
          {icon}
        </span>
        <ArrowUpRight
          size={15}
          className="text-text-muted/50 transition-colors group-hover:text-accent"
          aria-hidden
        />
      </div>
      <div>
        <p className="text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
          {value}
        </p>
        <p className="mt-1.5 text-[13px] font-medium text-foreground">{label}</p>
        <p className="text-xs text-text-muted">{detail}</p>
      </div>
    </Link>
  );
}
