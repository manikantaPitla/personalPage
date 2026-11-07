import type { ReactNode } from "react";

interface DashboardCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  href?: string;
}

export default function DashboardCard({ icon, label, value, href }: DashboardCardProps) {
  const Wrapper = href ? "a" : "div";
  const wrapperProps = href
    ? { href, className: "block group no-underline" }
    : { className: "block" };

  return (
    <Wrapper {...wrapperProps}>
      <div className="bg-surface border border-border-custom rounded-lg p-3.5 sm:p-5 flex items-start gap-3 sm:gap-4 hover:border-accent/40 transition-all duration-200 group-hover:-translate-y-0.5 shadow-sm">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-accent-soft flex items-center justify-center text-accent flex-shrink-0">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-[9px] sm:text-[10px] font-semibold tracking-widest uppercase text-text-muted mb-1 truncate">
            {label}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-foreground leading-none">
            {value}
          </p>
        </div>
      </div>
    </Wrapper>
  );
}

