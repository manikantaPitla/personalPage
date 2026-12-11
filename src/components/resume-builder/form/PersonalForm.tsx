"use client";

import type { ResumeData } from "@/types/resume";
import { FormField, TextArea, TextInput } from "./FormPrimitives";

interface Props {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

export default function PersonalForm({ data, onChange }: Props) {
  const p = data.personal;
  const set = (key: keyof typeof p, val: string) =>
    onChange({ ...data, personal: { ...p, [key]: val } });

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Full Name">
          <TextInput value={p.fullName} onChange={(v) => set("fullName", v)} placeholder="Alex Rivera" />
        </FormField>
        <FormField label="Target Role">
          <TextInput
            value={p.title}
            onChange={(v) => set("title", v)}
            placeholder="Senior Software Engineer"
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Email">
          <TextInput
            type="email"
            value={p.email}
            onChange={(v) => set("email", v)}
            placeholder="alex@example.com"
          />
        </FormField>
        <FormField label="Phone">
          <TextInput
            type="tel"
            value={p.phone}
            onChange={(v) => set("phone", v)}
            placeholder="+1 (415) 555-0192"
          />
        </FormField>
      </div>

      <FormField label="Location">
        <TextInput
          value={p.location}
          onChange={(v) => set("location", v)}
          placeholder="San Francisco, CA"
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FormField label="Website">
          <TextInput
            value={p.website}
            onChange={(v) => set("website", v)}
            placeholder="alexrivera.dev"
          />
        </FormField>
        <FormField label="LinkedIn">
          <TextInput
            value={p.linkedin}
            onChange={(v) => set("linkedin", v)}
            placeholder="linkedin.com/in/alex"
          />
        </FormField>
        <FormField label="GitHub">
          <TextInput
            value={p.github}
            onChange={(v) => set("github", v)}
            placeholder="github.com/alex"
          />
        </FormField>
      </div>

      <FormField label="Professional Summary" hint="2–4 concise sentences">
        <TextArea
          value={p.summary}
          onChange={(v) => set("summary", v)}
          placeholder="Results-driven engineer with experience designing scalable web applications..."
          rows={3}
        />
      </FormField>
    </div>
  );
}
