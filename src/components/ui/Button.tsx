import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary: "bg-accent hover:bg-accent-hover text-text-inverse shadow-xs",
    secondary: "border border-border-custom bg-surface hover:bg-surface/80 text-foreground",
    outline: "border border-border-custom bg-background hover:border-accent/40 text-foreground",
    danger: "border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-500",
    ghost: "text-text-muted hover:text-foreground hover:bg-surface-elevated",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-4 py-2 text-xs font-semibold rounded-lg gap-1.5",
    lg: "px-5 py-2.5 text-xs sm:text-sm rounded-lg gap-2",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", loading = false, disabled, children, type = "button", ...props }, ref) => (
        <button
            ref={ref}
            type={type}
            disabled={disabled || loading}
            className={cn(
                "inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
                VARIANT_CLASSES[variant],
                SIZE_CLASSES[size],
                className
            )}
            {...props}
        >
            {loading && <Loader2 size={14} className="animate-spin shrink-0" />}
            {children}
        </button>
    )
);

Button.displayName = "Button";
