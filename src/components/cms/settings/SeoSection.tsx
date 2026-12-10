import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";

export default function SeoSection({ form }: { form: SettingsForm }) {
  return (
    <CMSCard
      title="Search and sharing"
      description="How your site appears in search results and link previews."
    >
      <div className="space-y-4">
        <FormField
          label="Site title"
          hint="Around 60 characters or fewer displays best."
          value={form.seoTitle}
          onChange={(e) => form.setSeoTitle(e.target.value)}
        />
        <FormField
          as="textarea"
          label="Description"
          hint="Around 160 characters or fewer displays best."
          rows={3}
          value={form.seoDescription}
          onChange={(e) => form.setSeoDescription(e.target.value)}
        />
      </div>
    </CMSCard>
  );
}
