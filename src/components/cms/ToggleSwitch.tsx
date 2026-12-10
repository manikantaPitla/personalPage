"use client";

import { cn } from "@/lib/utils";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  /** Accessible name when no visible label is shown. */
  ariaLabel?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
  id?: string;
}

export default function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  ariaLabel,
  size = "md",
  disabled = false,
  className,
  id,
}: ToggleSwitchProps) {
  const small = size === "sm";

  const control = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex flex-shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:cursor-not-allowed disabled:opacity-50",
        small ? "h-[18px] w-8" : "h-5 w-9",
        checked ? "bg-accent" : "bg-foreground/20"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none inline-block rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition-transform duration-150",
          small ? "h-3.5 w-3.5" : "h-4 w-4",
          checked && (small ? "translate-x-3.5" : "translate-x-4")
        )}
      />
    </button>
  );

  if (!label && !description) return <span className={className}>{control}</span>;

  return (
    <label
      className={cn(
        "flex items-start gap-3",
        disabled ? "opacity-60" : "cursor-pointer",
        className
      )}
    >
      {control}
      <span className="flex flex-col">
        {label && (
          <span className="text-[13px] font-medium leading-5 text-foreground">{label}</span>
        )}
        {description && <span className="text-xs leading-snug text-text-muted">{description}</span>}
      </span>
    </label>
  );
}
