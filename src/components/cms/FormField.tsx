import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
  ReactNode,
} from "react";

interface BaseProps {
  label: string;
  id?: string;
  error?: string;
  /** Helper text shown under the control. */
  hint?: string;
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

const FIELD_STYLES = "field px-3 py-2 text-[13px] rounded-lg";
const LABEL_STYLES = "text-xs font-medium text-foreground/80";

function Footer({ error, hint }: { error?: string; hint?: string }) {
  if (error) return <span className="text-xs font-medium text-red-500">{error}</span>;
  if (hint) return <span className="text-xs text-text-muted">{hint}</span>;
  return null;
}

export default function FormField(props: FormFieldProps) {
  const { label, id, error, hint, className = "", as, ...rest } = props;
  const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
  const invalid = Boolean(error);

  if (as === "textarea") {
    const { rows = 3, ...textareaProps } = rest as TextareaHTMLAttributes<HTMLTextAreaElement>;
    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        <label htmlFor={inputId} className={LABEL_STYLES}>
          {label}
        </label>
        <textarea
          id={inputId}
          rows={rows}
          aria-invalid={invalid}
          className={`${FIELD_STYLES} resize-y min-h-[80px]`}
          {...textareaProps}
        />
        <Footer error={error} hint={hint} />
      </div>
    );
  }

  if (as === "select") {
    const { options, ...selectProps } = rest as SelectHTMLAttributes<HTMLSelectElement> & {
      options: { label: string; value: string }[];
    };
    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        <label htmlFor={inputId} className={LABEL_STYLES}>
          {label}
        </label>
        <select
          id={inputId}
          aria-invalid={invalid}
          className={`${FIELD_STYLES} cursor-pointer`}
          {...selectProps}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-surface text-foreground">
              {opt.label}
            </option>
          ))}
        </select>
        <Footer error={error} hint={hint} />
      </div>
    );
  }

  const { icon, rightAction, ...inputProps } = rest as InputHTMLAttributes<HTMLInputElement> & {
    icon?: ReactNode;
    rightAction?: ReactNode;
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className={LABEL_STYLES}>
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <span className="pointer-events-none absolute left-3 text-text-muted">{icon}</span>
        )}
        <input
          id={inputId}
          aria-invalid={invalid}
          className={`${FIELD_STYLES} ${icon ? "pl-9" : ""} ${rightAction ? "pr-10" : ""}`}
          {...inputProps}
        />
        {rightAction && <div className="absolute right-2.5 flex items-center">{rightAction}</div>}
      </div>
      <Footer error={error} hint={hint} />
    </div>
  );
}
