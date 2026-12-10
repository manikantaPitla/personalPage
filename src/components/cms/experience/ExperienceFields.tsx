import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import LinksEditor from "@/components/cms/experience/LinksEditor";
import type { ExperienceItem } from "@/types/portfolio";

interface ExperienceFieldsProps {
  item: ExperienceItem;
  onChange: <K extends keyof ExperienceItem>(field: K, value: ExperienceItem[K]) => void;
}

export default function ExperienceFields({ item, onChange }: ExperienceFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Job title"
          value={item.title}
          onChange={(e) => onChange("title", e.target.value)}
        />
        <FormField
          label="Company"
          value={item.organization}
          onChange={(e) => onChange("organization", e.target.value)}
        />
        <FormField
          label="Dates"
          value={item.year}
          placeholder="e.g. Nov 2026 – Present"
          onChange={(e) => onChange("year", e.target.value)}
          className="sm:col-span-2"
        />
      </div>

      <TiptapEditor
        label="Responsibilities and impact"
        value={item.description || ""}
        onChange={(html) => onChange("description", html)}
        placeholder="Highlight core responsibilities, key achievements, and technical impact..."
        minHeight="min-h-[140px]"
      />

      <LinksEditor links={item.links || []} onChange={(links) => onChange("links", links)} />
    </>
  );
}
