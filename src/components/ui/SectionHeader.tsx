interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  /** Override the default bottom margin (mb-14). Pass "" to remove it. */
  className?: string;
}

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  centered = false,
  className = "mb-14",
}: SectionHeaderProps) {
  return (
    <div className={`${className} ${centered ? "text-center" : ""}`}>
      <div className={`flex items-center gap-2 mb-4 ${centered ? "justify-center" : ""}`}>
        <span className="h-px w-6 bg-orange-500 flex-shrink-0" />
        <span className="text-orange-500 text-xs font-semibold tracking-widest uppercase">
          {eyebrow}
        </span>
      </div>
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-zinc-400 leading-relaxed text-base ${
            centered ? "max-w-2xl mx-auto" : "max-w-2xl"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
