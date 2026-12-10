import RichText from "@/components/ui/RichText";

interface RichSummaryProps {
  html: string;
  lines?: 2 | 3;
}

/** Clamped preview of a rich-text description, shown on collapsed entries. */
export default function RichSummary({ html, lines = 2 }: RichSummaryProps) {
  if (!html) return null;
  return (
    <div
      className={`text-[13px] leading-relaxed text-text-muted ${lines === 2 ? "line-clamp-2" : "line-clamp-3"}`}
    >
      <RichText content={html} />
    </div>
  );
}
