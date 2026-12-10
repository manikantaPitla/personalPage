import { Check } from "lucide-react";
import { COLOR_PRESETS, sameColor } from "@/components/cms/settings/settings-options";
import { cn } from "@/lib/utils";

interface PresetSwatchesProps {
  dark: string;
  light: string;
  onSelect: (dark: string, light: string) => void;
}

export default function PresetSwatches({ dark, light, onSelect }: PresetSwatchesProps) {
  const active = COLOR_PRESETS.find((p) => sameColor(p.dark, dark) && sameColor(p.light, light));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground/80">Presets</span>
        <span className="text-xs text-text-muted">{active?.name ?? "Custom colors"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {COLOR_PRESETS.map((preset) => {
          const selected = preset === active;
          return (
            <button
              key={preset.name}
              type="button"
              title={preset.name}
              aria-label={preset.name}
              aria-pressed={selected}
              onClick={() => onSelect(preset.dark, preset.light)}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full border border-black/10 cursor-pointer transition-transform hover:scale-110",
                selected && "ring-2 ring-accent ring-offset-2 ring-offset-surface"
              )}
              style={{
                background: `linear-gradient(135deg, ${preset.dark} 50%, ${preset.light} 50%)`,
              }}
            >
              {selected && <Check size={12} className="text-white" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
