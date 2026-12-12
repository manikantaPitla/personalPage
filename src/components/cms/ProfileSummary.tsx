import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import type { UnifiedPortfolioData } from "@/types/portfolio";

interface ProfileSummaryProps {
    data: UnifiedPortfolioData;
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="mt-0.5 truncate text-[13px] font-medium text-foreground">{children}</dd>
        </div>
    );
}

export default function ProfileSummary({ data }: ProfileSummaryProps) {
    return (
        <CMSCard
            title="Profile"
            description="The identity shown across your site."
            action={
                <Link
                    href="/cms/profile"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-custom bg-surface hover:bg-foreground/[0.04] text-xs font-semibold text-text-muted hover:text-foreground transition-colors no-underline"
                >
                    <span>Edit profile</span>
                    <ArrowRight size={12} />
                </Link>
            }
        >
            <div className="flex items-start gap-3">
                {data.avatarUrl ? (
                    <span className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl border border-border-custom">
                        <Image src={data.avatarUrl} alt={data.name} fill sizes="48px" className="object-cover" />
                    </span>
                ) : (
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-accent-soft text-base font-semibold text-accent">
                        {data.name.charAt(0)}
                    </span>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{data.name}</p>
                        {data.preferredName && <span className="text-[11px] text-text-muted font-mono shrink-0">({data.preferredName})</span>}
                    </div>
                    <p className="truncate text-[13px] text-text-muted">{data.role}</p>
                </div>
                {data.workStatus && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-md text-[11px] font-medium bg-accent-soft text-accent border border-accent/20 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                        {data.workStatus}
                    </span>
                )}
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border-custom/70 pt-5 sm:grid-cols-2">
                <Detail label="Email">{data.email || <span className="text-text-muted">Not set</span>}</Detail>
                <Detail label="Location">{data.location || <span className="text-text-muted">Not set</span>}</Detail>
                <Detail label="GitHub">{data.githubUsername ? `@${data.githubUsername}` : <span className="text-text-muted">Not set</span>}</Detail>
                <Detail label="Social links">{data.socials.length} connected</Detail>
                <Detail label="Resume">
                    {data.resumeUrl ? (
                        <a
                            href={data.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent hover:underline inline-flex items-center gap-1"
                        >
                            <span>Open resume</span>
                            <ExternalLink size={11} />
                        </a>
                    ) : (
                        <span className="text-text-muted">Not uploaded</span>
                    )}
                </Detail>
            </dl>
        </CMSCard>
    );
}
