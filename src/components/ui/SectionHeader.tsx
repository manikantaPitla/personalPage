interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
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
      <div className={`flex items-center gap-2 mb-5 ${centered ? "justify-center" : ""}`}>
        <span className="pill px-3.5 py-1.5 font-mono text-accent text-[11px] font-semibold tracking-widest uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
          {eyebrow}
        </span>
      </div>
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-text-muted leading-relaxed text-base ${
            centered ? "max-w-2xl mx-auto" : "max-w-2xl"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
