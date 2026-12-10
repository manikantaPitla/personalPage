import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name. Also shown as the tooltip. */
  label: string;
  icon: ReactNode;
  tone?: "neutral" | "danger";
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, tone = "neutral", className, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer transition-colors duration-150",
        "disabled:opacity-30 disabled:pointer-events-none",
        tone === "danger"
          ? "text-text-muted hover:text-red-500 hover:bg-red-500/10"
          : "text-text-muted hover:text-foreground hover:bg-foreground/5",
        className
      )}
      {...rest}
    >
      {icon}
    </button>
  );
});

export default IconButton;
