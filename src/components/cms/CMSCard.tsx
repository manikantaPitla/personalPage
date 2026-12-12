import type { ReactNode } from "react";

interface CMSCardProps {
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
    noPadding?: boolean;
    variant?: "default" | "section";
}

export default function CMSCard({ title, description, action, children, footer, className = "", noPadding = false, variant = "default" }: CMSCardProps) {
    const hasHeader = Boolean(title || action);

    if (variant === "section") {
        return (
            <section className={className}>
                {hasHeader && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
                        <div className="min-w-0 flex-1">
                            {title && <h3 className="text-sm font-semibold text-foreground leading-snug break-words">{title}</h3>}
                            {description && <p className="text-xs text-text-muted mt-0.5 leading-relaxed break-words">{description}</p>}
                        </div>
                        {action && <div className="flex items-center gap-2 flex-wrap self-start sm:self-center flex-shrink-0">{action}</div>}
                    </div>
                )}

                <div>{children}</div>

                {footer && <div className="pt-4 mt-4 border-t border-border-custom/70 flex flex-wrap items-center justify-between gap-2">{footer}</div>}
            </section>
        );
    }

    return (
        <div className={`bg-surface border border-border-custom/80 rounded-xl transition-all duration-200 shadow-xs ${className}`}>
            {hasHeader && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-border-custom/70">
                    <div className="min-w-0 flex-1">
                        {title && <h3 className="text-sm font-semibold text-foreground leading-snug break-words">{title}</h3>}
                        {description && <p className="text-xs text-text-muted mt-0.5 leading-relaxed break-words">{description}</p>}
                    </div>
                    {action && <div className="flex items-center gap-2 flex-wrap self-start sm:self-center flex-shrink-0">{action}</div>}
                </div>
            )}

            <div className={noPadding ? "" : "p-5"}>{children}</div>

            {footer && (
                <div className="px-5 py-3.5 border-t border-border-custom/70 rounded-b-xl flex flex-wrap items-center justify-between gap-2">{footer}</div>
            )}
        </div>
    );
}
