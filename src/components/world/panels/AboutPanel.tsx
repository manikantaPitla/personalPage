import RichText from "@/components/ui/RichText";
import type { WorldData } from "../types";

export default function AboutPanel({ data }: { data: WorldData }) {
  const { lead, content, contentSecondary } = data.about;
  return (
    <div className="flex flex-col gap-4">
      <RichText
        content={lead}
        className="text-foreground/90 text-[0.95rem] leading-[1.7] font-medium"
      />
      <RichText content={content} className="text-text-muted text-sm leading-[1.7]" />
      {contentSecondary ? (
        <RichText content={contentSecondary} className="text-text-muted text-sm leading-[1.7]" />
      ) : null}
      <ul className="flex flex-wrap gap-2 list-none p-0 m-0 pt-1">
        {[data.role, data.location].filter(Boolean).map((chip) => (
          <li
            key={chip}
            className="font-mono text-[12px] text-text-muted px-3 py-1.5 rounded-full border border-border-custom"
          >
            {chip}
          </li>
        ))}
      </ul>
    </div>
  );
}
