import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { BODY_FONT_OPTIONS, MONO_FONT_OPTIONS } from "@/components/cms/settings/settings-options";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";

/** Known fonts plus the saved one when it isn't in the curated list. */
const fontOptions = (known: string[], current: string, defaultFont: string) => {
  const options = known.map((font) => ({
    value: font,
    label: font === defaultFont ? `${font} (default)` : font,
  }));
  return known.includes(current)
    ? options
    : [{ value: current, label: `${current} (custom)` }, ...options];
};

export default function TypographySection({ form }: { form: SettingsForm }) {
  return (
    <CMSCard title="Typography" description="Fonts used across the public site.">
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            as="select"
            label="Headings and body"
            hint="Headings, paragraphs and navigation."
            value={form.fontBody}
            options={fontOptions(BODY_FONT_OPTIONS, form.fontBody, "Space Grotesk")}
            onChange={(e) => form.setFontBody(e.target.value)}
          />
          <FormField
            as="select"
            label="Code and labels"
            hint="Code snippets and small technical labels."
            value={form.fontMono}
            options={fontOptions(MONO_FONT_OPTIONS, form.fontMono, "DM Mono")}
            onChange={(e) => form.setFontMono(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2 rounded-lg border border-border-custom bg-surface-elevated/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p
            className="truncate text-sm font-semibold text-foreground"
            style={{ fontFamily: form.fontBody }}
          >
            Engineering resilient web systems and elegant interfaces.
          </p>
          <code
            className="flex-shrink-0 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent"
            style={{ fontFamily: form.fontMono }}
          >
            {`const stack = ["Next.js", "TS"];`}
          </code>
        </div>
      </div>
    </CMSCard>
  );
}
