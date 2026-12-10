import Link from "next/link";
import { Check, ChevronRight, Circle } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import Badge from "@/components/cms/ui/Badge";
import type { ContentCheck } from "@/components/cms/dashboard/content-checks";

interface ContentHealthProps {
  checks: ContentCheck[];
}

export default function ContentHealth({ checks }: ContentHealthProps) {
  const passed = checks.filter((check) => check.passed).length;
  const complete = passed === checks.length;
  const percent = Math.round((passed / checks.length) * 100);

  return (
    <CMSCard
      title="Content health"
      description="What's left before the site is fully set up."
      action={
        <Badge tone={complete ? "success" : "accent"}>
          {passed} of {checks.length} done
        </Badge>
      }
      flush
    >
      <div
        className="h-1 bg-foreground/[0.06]"
        role="progressbar"
        aria-label="Content completeness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className="h-full bg-accent transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="divide-y divide-border-custom">
        {checks.map((check) => (
          <li key={check.id}>
            <Link
              href={check.href}
              className="group flex items-center gap-3 px-5 py-3 no-underline transition-colors hover:bg-foreground/[0.03]"
            >
              <span
                className={
                  check.passed
                    ? "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "flex h-5 w-5 flex-shrink-0 items-center justify-center text-text-muted/60"
                }
              >
                {check.passed ? <Check size={12} strokeWidth={3} /> : <Circle size={14} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-foreground">{check.label}</span>
                {!check.passed && (
                  <span className="block text-xs text-text-muted">{check.hint}</span>
                )}
              </span>
              <ChevronRight
                size={14}
                className="flex-shrink-0 text-text-muted/40 transition-colors group-hover:text-accent"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </CMSCard>
  );
}
