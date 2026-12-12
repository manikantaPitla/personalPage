import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface DashboardCardProps {
    icon: ReactNode;
    label: string;
    value: string | number;
    href?: string;
}

export default function DashboardCard({ icon, label, value, href }: DashboardCardProps) {
    const content = (
        <div className="bg-surface border border-border-custom rounded-xl p-4 sm:p-5 flex items-center justify-between hover:border-accent/50 hover:shadow-sm transition-all duration-200 group-hover:-translate-y-0.5">
            <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-accent-soft flex items-center justify-center text-accent shrink-0 group-hover:scale-105 transition-transform duration-200">
                    {icon}
                </div>
                <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted mb-1 truncate">{label}</p>
                    <p className="text-2xl sm:text-3xl font-bold font-mono text-foreground leading-none tracking-tight">{value}</p>
                </div>
            </div>
            {href && (
                <div className="w-7 h-7 rounded-lg bg-surface-elevated/60 text-text-muted/60 group-hover:text-accent group-hover:bg-accent-soft flex items-center justify-center transition-all shrink-0">
                    <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
            )}
        </div>
    );

    if (href) {
        return (
            <Link href={href} className="block group no-underline">
                {content}
            </Link>
        );
    }

    return <div className="block">{content}</div>;
}
