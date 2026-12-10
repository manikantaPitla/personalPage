import Link from "next/link";
import CMSCard from "@/components/cms/CMSCard";
import Badge from "@/components/cms/ui/Badge";
import { buttonStyles } from "@/components/cms/ui/Button";
import type { SectionVisibilityRow } from "@/components/cms/dashboard/content-checks";

interface SectionVisibilityProps {
  rows: SectionVisibilityRow[];
}

export default function SectionVisibility({ rows }: SectionVisibilityProps) {
  return (
    <CMSCard
      title="Site sections"
      description="Which sections visitors can see right now."
      action={
        <Link href="/cms/settings" className={buttonStyles("secondary", "sm")}>
          Change
        </Link>
      }
      flush
    >
      <ul className="divide-y divide-border-custom">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center justify-between gap-3 px-5 py-2.5">
            <Link
              href={row.href}
              className="text-[13px] font-medium text-foreground no-underline hover:text-accent"
            >
              {row.label}
            </Link>
            <Badge tone={row.visible ? "success" : "neutral"} dot>
              {row.visible ? "Live" : "Hidden"}
            </Badge>
          </li>
        ))}
      </ul>
    </CMSCard>
  );
}
