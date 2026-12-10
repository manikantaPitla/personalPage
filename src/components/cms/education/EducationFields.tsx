import FormField from "@/components/cms/FormField";
import TiptapEditor from "@/components/cms/TiptapEditor";
import type { EducationItem } from "@/types/portfolio";

interface EducationFieldsProps {
  item: EducationItem;
  onChange: <K extends keyof EducationItem>(field: K, value: EducationItem[K]) => void;
}

export default function EducationFields({ item, onChange }: EducationFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Degree or certification"
          value={item.title}
          onChange={(e) => onChange("title", e.target.value)}
        />
        <FormField
          label="Institution"
          value={item.institution}
          onChange={(e) => onChange("institution", e.target.value)}
        />
        <FormField
          label="Dates"
          value={item.year}
          placeholder="e.g. 2022 – 2026"
          onChange={(e) => onChange("year", e.target.value)}
          className="sm:col-span-2"
        />
      </div>

      <TiptapEditor
        label="Details"
        value={item.description || ""}
        onChange={(html) => onChange("description", html)}
        placeholder="Coursework, specialization or key milestones..."
        minHeight="min-h-[120px]"
      />
    </>
  );
}
