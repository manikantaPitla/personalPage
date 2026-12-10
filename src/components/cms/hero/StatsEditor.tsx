import { Plus, Trash2 } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import Button from "@/components/cms/ui/Button";
import IconButton from "@/components/cms/ui/IconButton";
import type { Stat } from "@/types/portfolio";

interface StatsEditorProps {
  stats: Stat[];
  onChange: (stats: Stat[]) => void;
}

export default function StatsEditor({ stats, onChange }: StatsEditorProps) {
  const setStat = (index: number, partial: Partial<Stat>) =>
    onChange(stats.map((stat, i) => (i === index ? { ...stat, ...partial } : stat)));

  return (
    <CMSCard
      title="Key metrics"
      description="Stat tiles shown in the highlight grid below the hero."
      action={
        <Button
          size="sm"
          icon={<Plus size={13} />}
          onClick={() => onChange([...stats, { value: "10+", label: "New metric" }])}
        >
          Add metric
        </Button>
      }
    >
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {stats.map((stat, index) => (
          <li
            key={index}
            className="flex items-end gap-2 rounded-lg border border-border-custom bg-surface-elevated/40 p-3"
          >
            <FormField
              label="Value"
              value={stat.value}
              placeholder="6+"
              onChange={(e) => setStat(index, { value: e.target.value })}
              className="w-24 flex-shrink-0"
            />
            <FormField
              label="Label"
              value={stat.label}
              placeholder="Projects shipped"
              onChange={(e) => setStat(index, { label: e.target.value })}
              className="min-w-0 flex-1"
            />
            {stats.length > 1 && (
              <IconButton
                label="Remove metric"
                tone="danger"
                icon={<Trash2 size={14} />}
                onClick={() => onChange(stats.filter((_, i) => i !== index))}
                className="mb-0.5"
              />
            )}
          </li>
        ))}
      </ul>
    </CMSCard>
  );
}
