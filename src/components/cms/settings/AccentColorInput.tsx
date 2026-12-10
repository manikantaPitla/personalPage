interface AccentColorInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Color swatch (native picker) beside an editable hex value. */
export default function AccentColorInput({ label, value, onChange }: AccentColorInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-foreground/80">{label}</span>
      <div className="flex items-center gap-2">
        <span
          className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-lg border border-border-custom"
          style={{ backgroundColor: value }}
        >
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} picker`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} hex value`}
          placeholder="#EA580C"
          className="field h-9 flex-1 px-3 text-[13px] uppercase"
        />
      </div>
    </div>
  );
}
