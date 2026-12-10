import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import Button from "@/components/cms/ui/Button";
import IconButton from "@/components/cms/ui/IconButton";

interface RolesEditorProps {
  roles: string[];
  onChange: (roles: string[]) => void;
}

export default function RolesEditor({ roles, onChange }: RolesEditorProps) {
  const setRole = (index: number, value: string) =>
    onChange(roles.map((role, i) => (i === index ? value : role)));

  const move = (from: number, to: number) => {
    if (to < 0 || to >= roles.length) return;
    const next = [...roles];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  return (
    <CMSCard
      title="Roles"
      description="These rotate in the typewriter animation beside your name, from top to bottom."
      action={
        <Button size="sm" icon={<Plus size={13} />} onClick={() => onChange([...roles, ""])}>
          Add role
        </Button>
      }
    >
      <ul className="space-y-2">
        {roles.map((role, index) => (
          <li key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={role}
              aria-label={`Role ${index + 1}`}
              placeholder="e.g. Full Stack Developer"
              onChange={(e) => setRole(index, e.target.value)}
              className="field h-9 flex-1 px-3 text-[13px]"
            />
            <IconButton
              label="Move up"
              icon={<ArrowUp size={14} />}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
            />
            <IconButton
              label="Move down"
              icon={<ArrowDown size={14} />}
              disabled={index === roles.length - 1}
              onClick={() => move(index, index + 1)}
            />
            <IconButton
              label="Delete role"
              tone="danger"
              icon={<Trash2 size={14} />}
              disabled={roles.length <= 1}
              onClick={() => onChange(roles.filter((_, i) => i !== index))}
            />
          </li>
        ))}
      </ul>
    </CMSCard>
  );
}
