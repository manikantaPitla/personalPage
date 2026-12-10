"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import Button from "@/components/cms/ui/Button";
import { parseNewSkills } from "@/components/cms/skills/skill-utils";

interface SkillChipsEditorProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

/** Chip list with an input. Enter or comma adds, backspace on an empty input removes the last chip. */
export default function SkillChipsEditor({ skills, onChange }: SkillChipsEditorProps) {
  const [draft, setDraft] = useState("");

  const addFrom = (raw: string) => {
    const added = parseNewSkills(raw, skills);
    if (added.length > 0) onChange([...skills, ...added]);
    setDraft("");
  };

  const removeAt = (index: number) => onChange(skills.filter((_, i) => i !== index));

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium text-foreground/80">Skills</p>
        <p className="text-xs text-text-muted">
          Press Enter or comma to add. Paste a list to add several.
        </p>
      </div>

      <div className="flex min-h-11 flex-wrap content-start gap-1.5 rounded-lg border border-border-custom bg-background p-2">
        {skills.length === 0 && (
          <span className="px-1 py-1 text-xs text-text-muted">No skills yet.</span>
        )}
        {skills.map((skill, index) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 rounded-md border border-border-custom bg-surface py-1 pl-2.5 pr-1 text-xs font-medium text-foreground"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeAt(index)}
              aria-label={`Remove ${skill}`}
              className="rounded p-0.5 text-text-muted transition-colors hover:text-red-500 cursor-pointer"
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>

      <div className="flex max-w-md items-center gap-2">
        <input
          type="text"
          value={draft}
          placeholder="Add a skill"
          aria-label="Add a skill"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addFrom(draft);
            } else if (e.key === "Backspace" && !draft && skills.length > 0) {
              removeAt(skills.length - 1);
            }
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (text.includes(",")) {
              e.preventDefault();
              addFrom(text);
            }
          }}
          className="field h-9 flex-1 px-3 text-[13px]"
        />
        <Button variant="primary" icon={<Plus size={14} />} onClick={() => addFrom(draft)}>
          Add
        </Button>
      </div>
    </div>
  );
}
