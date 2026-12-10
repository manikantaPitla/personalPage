import { Plus, Trash2 } from "lucide-react";
import FormField from "@/components/cms/FormField";
import Button from "@/components/cms/ui/Button";
import IconButton from "@/components/cms/ui/IconButton";
import type { ExperienceLink } from "@/types/portfolio";

interface LinksEditorProps {
  links: ExperienceLink[];
  onChange: (links: ExperienceLink[]) => void;
}

export default function LinksEditor({ links, onChange }: LinksEditorProps) {
  const updateLink = (index: number, partial: Partial<ExperienceLink>) =>
    onChange(links.map((link, i) => (i === index ? { ...link, ...partial } : link)));

  return (
    <div className="space-y-3 border-t border-border-custom pt-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-foreground/80">Links</p>
          <p className="text-xs text-text-muted">Certificates, project pages or press mentions.</p>
        </div>
        <Button
          size="sm"
          icon={<Plus size={13} />}
          onClick={() => onChange([...links, { label: "", url: "" }])}
        >
          Add link
        </Button>
      </div>

      {links.map((link, index) => (
        <div key={index} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1.5fr_auto]">
          <FormField
            label="Label"
            value={link.label}
            placeholder="e.g. Certificate"
            onChange={(e) => updateLink(index, { label: e.target.value })}
          />
          <FormField
            label="URL"
            value={link.url}
            placeholder="https://"
            onChange={(e) => updateLink(index, { url: e.target.value })}
          />
          <IconButton
            label="Remove link"
            tone="danger"
            icon={<Trash2 size={15} />}
            onClick={() => onChange(links.filter((_, i) => i !== index))}
            className="mb-0.5"
          />
        </div>
      ))}
    </div>
  );
}
