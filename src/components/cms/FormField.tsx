import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from "react";

interface BaseProps {
    label: string;
    id?: string;
    error?: string;
    className?: string;
}

type InputProps = BaseProps &
    InputHTMLAttributes<HTMLInputElement> & {
        as?: "input";
        icon?: ReactNode;
        rightAction?: ReactNode;
    };

type TextareaProps = BaseProps &
    TextareaHTMLAttributes<HTMLTextAreaElement> & {
        as: "textarea";
        rows?: number;
        icon?: never;
        rightAction?: never;
    };

type SelectProps = BaseProps &
    SelectHTMLAttributes<HTMLSelectElement> & {
        as: "select";
        options: { label: string; value: string }[];
        icon?: never;
        rightAction?: never;
    };

export type FormFieldProps = InputProps | TextareaProps | SelectProps;

export default function FormField(props: FormFieldProps) {
    const { label, id, error, className = "", as, ...rest } = props;
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

    const baseInputStyles =
        "w-full bg-surface border border-border-custom rounded-lg px-3.5 py-2.5 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all duration-200 text-sm";

    if (as === "textarea") {
        const { rows = 3, ...textareaProps } = rest as TextareaHTMLAttributes<HTMLTextAreaElement>;
        return (
            <div className={`flex flex-col gap-1.5 ${className}`}>
                <label htmlFor={inputId} className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                    {label}
                </label>
                <textarea id={inputId} rows={rows} className={`${baseInputStyles} resize-y min-h-[80px]`} {...textareaProps} />
                {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
            </div>
        );
    }

    if (as === "select") {
        const { options, ...selectProps } = rest as SelectHTMLAttributes<HTMLSelectElement> & {
            options: { label: string; value: string }[];
        };
        return (
            <div className={`flex flex-col gap-1.5 ${className}`}>
                <label htmlFor={inputId} className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                    {label}
                </label>
                <select id={inputId} className={`${baseInputStyles} cursor-pointer`} {...selectProps}>
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-surface text-foreground">
                            {opt.label}
                        </option>
                    ))}
                </select>
                {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
            </div>
        );
    }

    // Input
    const { icon, rightAction, ...inputProps } = rest as InputHTMLAttributes<HTMLInputElement> & {
        icon?: ReactNode;
        rightAction?: ReactNode;
    };

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            <label htmlFor={inputId} className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                {label}
            </label>
            <div className="relative flex items-center">
                {icon && <span className="absolute left-3 text-text-muted pointer-events-none">{icon}</span>}
                <input id={inputId} className={`${baseInputStyles} ${icon ? "pl-9" : ""} ${rightAction ? "pr-10" : ""}`} {...inputProps} />
                {rightAction && <div className="absolute right-2.5 flex items-center">{rightAction}</div>}
            </div>
            {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
        </div>
    );
}
