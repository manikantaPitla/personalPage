import { forwardRef, type ButtonHTMLAttributes, type ForwardedRef, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
}

export const buttonStyles = (variant: ButtonVariant, size: ButtonSize): string =>
  cn(
    "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap",
    "transition-colors duration-150 cursor-pointer select-none no-underline",
    "disabled:opacity-50 disabled:pointer-events-none",
    size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-[13px]",
    variant === "primary" &&
      "bg-accent text-text-inverse hover:bg-accent-hover shadow-[0_1px_2px_rgba(0,0,0,0.18)]",
    variant === "secondary" &&
      "bg-surface text-foreground border border-border-custom hover:bg-surface-elevated shadow-[var(--shadow-card)]",
    variant === "ghost" && "text-text-muted hover:text-foreground hover:bg-foreground/5",
    variant === "danger" &&
      "text-red-600 dark:text-red-400 border border-red-500/25 hover:bg-red-500/10"
  );

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    size = "md",
    icon,
    loading = false,
    className,
    children,
    ...rest
  }: ButtonProps,
  ref: ForwardedRef<HTMLButtonElement>
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(buttonStyles(variant, size), className)}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : icon}
      {children}
    </button>
  );
});

export default Button;
