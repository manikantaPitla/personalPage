import CMSCard from "@/components/cms/CMSCard";
import SettingsRow from "@/components/cms/settings/SettingsRow";
import { SECTION_LABELS } from "@/components/cms/settings/settings-options";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import type { SiteSectionsVisibility } from "@/types/portfolio";

const SECTION_KEYS = Object.keys(SECTION_LABELS) as (keyof SiteSectionsVisibility)[];

export default function VisibilitySection({ form }: { form: SettingsForm }) {
  return (
    <CMSCard
      title="Visibility"
      description="Choose which sections and actions appear on the public site."
      flush
    >
      <div className="divide-y divide-border-custom">
        <SettingsRow
          title="Resume button"
          description="Show a resume download button in the navigation."
        >
          <ToggleSwitch
            size="sm"
            ariaLabel="Show resume button"
            checked={form.showResumeButton}
            onChange={form.setShowResumeButton}
          />
        </SettingsRow>
        {SECTION_KEYS.map((key) => (
          <SettingsRow key={key} title={SECTION_LABELS[key]}>
            <ToggleSwitch
              size="sm"
              ariaLabel={`Show ${SECTION_LABELS[key]} section`}
              checked={form.sections[key]}
              onChange={(visible) => form.setSections((prev) => ({ ...prev, [key]: visible }))}
            />
          </SettingsRow>
        ))}
      </div>
    </CMSCard>
  );
}
