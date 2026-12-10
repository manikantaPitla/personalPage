import { Monitor, Moon, Sun } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import AccentColorInput from "@/components/cms/settings/AccentColorInput";
import AccentPreview from "@/components/cms/settings/AccentPreview";
import PresetSwatches from "@/components/cms/settings/PresetSwatches";
import SettingsRow from "@/components/cms/settings/SettingsRow";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";
import SegmentedControl from "@/components/cms/ui/SegmentedControl";

export default function AppearanceSection({ form }: { form: SettingsForm }) {
  return (
    <CMSCard
      title="Theme and colors"
      description="Default theme and the accent color of your site."
      flush
    >
      <SettingsRow title="Default theme" description="What first-time visitors see.">
        <SegmentedControl
          label="Default theme"
          value={form.defaultTheme}
          onChange={form.setDefaultTheme}
          options={[
            { value: "dark", label: "Dark", icon: <Moon size={12} /> },
            { value: "light", label: "Light", icon: <Sun size={12} /> },
            { value: "system", label: "System", icon: <Monitor size={12} /> },
          ]}
        />
      </SettingsRow>

      <div className="space-y-5 border-t border-border-custom p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AccentColorInput
            label="Accent in dark mode"
            value={form.accentColor}
            onChange={form.setAccentColor}
          />
          <AccentColorInput
            label="Accent in light mode"
            value={form.accentColorLight}
            onChange={form.setAccentColorLight}
          />
        </div>
        <PresetSwatches
          dark={form.accentColor}
          light={form.accentColorLight}
          onSelect={(dark, light) => {
            form.setAccentColor(dark);
            form.setAccentColorLight(light);
          }}
        />
        <AccentPreview
          dark={form.accentColor}
          light={form.accentColorLight}
          initial={form.defaultTheme === "light" ? "light" : "dark"}
        />
      </div>
    </CMSCard>
  );
}
