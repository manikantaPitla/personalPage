"use client";

interface ToggleSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    description?: string;
    size?: "sm" | "md";
    disabled?: boolean;
    className?: string;
    id?: string;
}

export default function ToggleSwitch({ checked, onChange, label, description, size = "md", disabled = false, className = "", id }: ToggleSwitchProps) {
    const isSm = size === "sm";

    return (
        <div
            className={`inline-flex items-center gap-2.5 select-none ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${className}`}
            onClick={(e) => {
                if (!disabled && (e.target as HTMLElement).tagName !== "BUTTON") {
                    onChange(!checked);
                }
            }}
        >
            <button
                id={id}
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled) onChange(!checked);
                }}
                className={`relative inline-flex items-center flex-shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent/40 ${
                    isSm ? "h-4 w-7" : "h-5 w-9"
                } ${checked ? "bg-accent" : "bg-border-custom dark:bg-zinc-700 hover:opacity-90"}`}
            >
                <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block rounded-full bg-white shadow transition-transform duration-200 ease-in-out ${
                        isSm ? "h-3 w-3" : "h-4 w-4"
                    } ${isSm ? (checked ? "translate-x-3" : "translate-x-0") : checked ? "translate-x-4" : "translate-x-0"}`}
                />
            </button>

            {(label || description) && (
                <div className="flex flex-col">
                    {label && <span className="text-xs font-semibold text-foreground leading-tight">{label}</span>}
                    {description && <span className="text-[11px] text-text-muted leading-tight mt-0.5">{description}</span>}
                </div>
            )}
        </div>
    );
}
