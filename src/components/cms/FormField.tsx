import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
  ReactNode,
} from "react";

interface BaseProps {
  label: string;
  id?: string;
  hint?: string;
  error?: string;
  className?: string;
}

type InputProps = BaseProps &
  InputHTMLAttributes<HTMLInputElement> & {
    as?: "input";
    icon?: ReactNode;
  };

type TextareaProps = BaseProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    as: "textarea";
    rows?: number;
    icon?: never;
  };

type SelectProps = BaseProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    as: "select";
    options: { label: string; value: string }[];
    icon?: never;
  };

export type FormFieldProps = InputProps | TextareaProps | SelectProps;

export default function FormField(props: FormFieldProps) {
  const { label, id, hint, error, className = "", ...rest } = props;
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");

  const baseInputStyles =
    "w-full bg-surface border border-border-custom rounded-lg px-3.5 py-2.5 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all duration-200 text-sm";

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label
          htmlFor={inputId}
          className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted"
        >
          {label}
        </label>
        {hint && <span className="text-[11px] text-text-muted/70">{hint}</span>}
      </div>

      {props.as === "textarea" ? (
        <textarea
          id={inputId}
          rows={props.rows || 3}
          className={`${baseInputStyles} resize-y min-h-[80px]`}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : props.as === "select" ? (
        <select
          id={inputId}
          className={`${baseInputStyles} cursor-pointer`}
          {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-surface text-foreground">
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <div className="relative flex items-center">
          {props.icon && (
            <span className="absolute left-3 text-text-muted pointer-events-none">
              {props.icon}
            </span>
          )}
          <input
            id={inputId}
            className={`${baseInputStyles} ${props.icon ? "pl-9" : ""}`}
            {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          />
        </div>
      )}

      {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
    </div>
  );
}
