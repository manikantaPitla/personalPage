import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";

export default function NavigationSection({ form }: { form: SettingsForm }) {
  return (
    <CMSCard title="Navigation" description="The button at the end of the top navigation bar.">
      <div className="max-w-sm">
        <FormField
          label="Button label"
          value={form.navCtaLabel}
          onChange={(e) => form.setNavCtaLabel(e.target.value)}
        />
      </div>
    </CMSCard>
  );
}
