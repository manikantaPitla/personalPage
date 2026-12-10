import { Plus, Trash2 } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";
import Button from "@/components/cms/ui/Button";
import EmptyState from "@/components/cms/ui/EmptyState";
import IconButton from "@/components/cms/ui/IconButton";
import type { SocialLink } from "@/types/portfolio";

export default function SocialLinksSection({ form }: { form: SettingsForm }) {
  const { socials, setSocials } = form;

  const update = (index: number, field: keyof SocialLink, value: string) =>
    setSocials(socials.map((social, i) => (i === index ? { ...social, [field]: value } : social)));

  const add = () => setSocials([...socials, { label: "", url: "https://" }]);

  return (
    <CMSCard
      title="Social links"
      description="Shown in the hero, the contact section and the footer."
      action={
        <Button size="sm" icon={<Plus size={13} />} onClick={add}>
          Add link
        </Button>
      }
    >
      {socials.length === 0 ? (
        <EmptyState title="No social links" description="Add a profile such as LinkedIn or X." />
      ) : (
        <ul className="space-y-3">
          {socials.map((social, index) => (
            <li
              key={index}
              className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_2fr_auto]"
            >
              <FormField
                label="Platform"
                value={social.label}
                placeholder="LinkedIn"
                onChange={(e) => update(index, "label", e.target.value)}
              />
              <FormField
                label="URL"
                value={social.url}
                onChange={(e) => update(index, "url", e.target.value)}
              />
              <IconButton
                label="Remove link"
                tone="danger"
                icon={<Trash2 size={15} />}
                onClick={() => setSocials(socials.filter((_, i) => i !== index))}
                className="mb-0.5 justify-self-end"
              />
            </li>
          ))}
        </ul>
      )}
    </CMSCard>
  );
}
