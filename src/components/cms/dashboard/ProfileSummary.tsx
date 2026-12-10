import Image from "next/image";
import Link from "next/link";
import CMSCard from "@/components/cms/CMSCard";
import Badge from "@/components/cms/ui/Badge";
import { buttonStyles } from "@/components/cms/ui/Button";
import type { UnifiedPortfolioData } from "@/types/portfolio";

interface ProfileSummaryProps {
  data: UnifiedPortfolioData;
}

interface DetailProps {
  label: string;
  children: React.ReactNode;
}

function Detail({ label, children }: DetailProps) {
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
        <Link href="/cms/profile" className={buttonStyles("secondary", "sm")}>
          Edit profile
        </Link>
      }
    >
      <div className="flex items-center gap-3">
        {data.avatarUrl ? (
          <span className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl border border-border-custom">
            <Image
              src={data.avatarUrl}
              alt={data.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </span>
        ) : (
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-accent-soft text-base font-semibold text-accent">
            {data.name.charAt(0)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{data.name}</p>
          <p className="truncate text-[13px] text-text-muted">{data.role}</p>
        </div>
        {data.workStatus && (
          <Badge tone="accent" dot className="hidden sm:inline-flex">
            {data.workStatus}
          </Badge>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border-custom pt-5 sm:grid-cols-2">
        <Detail label="Email">{data.email}</Detail>
        <Detail label="Location">{data.location}</Detail>
        <Detail label="GitHub">@{data.githubUsername}</Detail>
        <Detail label="Social links">{data.socials.length} connected</Detail>
        <Detail label="Resume">
          {data.resumeUrl ? (
            <a
              href={data.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              Open resume
            </a>
          ) : (
            <span className="text-text-muted">Not uploaded</span>
          )}
        </Detail>
      </dl>
    </CMSCard>
  );
}
