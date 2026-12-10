"use client";

import { useState, type CSSProperties } from "react";
import { Moon, Sun } from "lucide-react";
import SegmentedControl from "@/components/cms/ui/SegmentedControl";

interface AccentPreviewProps {
  dark: string;
  light: string;
  initial: "dark" | "light";
}

const PALETTE = {
  dark: { bg: "#0a0c18", surface: "#12162b", border: "#232948", text: "#f1f2f8", muted: "#8b90ad" },
  light: {
    bg: "#f6f3ee",
    surface: "#ffffff",
    border: "#e3ded4",
    text: "#1a1a22",
    muted: "#6b6b78",
  },
} as const;

/** Small mock of the public site, drawn with the chosen accent in either theme. */
export default function AccentPreview({ dark, light, initial }: AccentPreviewProps) {
  const [mode, setMode] = useState<"dark" | "light">(initial);
  const accent = mode === "dark" ? dark : light;
  const p = PALETTE[mode];

  const box: CSSProperties = { background: p.surface, borderColor: p.border, color: p.text };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground/80">Preview</span>
        <SegmentedControl
          label="Preview theme"
          value={mode}
          onChange={setMode}
          options={[
            { value: "dark", label: "Dark", icon: <Moon size={12} /> },
            { value: "light", label: "Light", icon: <Sun size={12} /> },
          ]}
        />
      </div>

      <div
        className="space-y-3 rounded-xl border p-4"
        style={{ background: p.bg, borderColor: p.border, color: p.text }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-lg px-3 py-1.5 text-xs font-semibold"
            style={{ background: accent, color: mode === "dark" ? "#0a0c18" : "#ffffff" }}
          >
            Primary button
          </span>
          <span className="rounded-lg border px-3 py-1.5 text-xs font-medium" style={box}>
            Secondary
          </span>
          <span
            className="rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ background: `${accent}26`, color: accent }}
          >
            Badge
          </span>
        </div>
        <div className="rounded-lg border p-3" style={box}>
          <p className="text-[13px] font-semibold">Project card</p>
          <p className="mt-0.5 text-xs" style={{ color: p.muted }}>
            Body text sits on the surface colour.{" "}
            <span style={{ color: accent }} className="font-medium">
              A link in the accent
            </span>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
