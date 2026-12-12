"use client";

import { useState } from "react";
import type { ResumeData, ResumeProject } from "../../types";
import { AddEntryButton, FormField, moveArrayItem, RepeatableCard, TextArea, TextInput } from "./FormPrimitives";

interface Props {
    data: ResumeData;
    onChange: (data: ResumeData) => void;
}

function newItem(): ResumeProject {
    return { id: crypto.randomUUID(), name: "", url: "", techStack: "", description: "" };
}

export default function ProjectsForm({ data, onChange }: Props) {
    const list = data.projects;
    const [expandedId, setExpandedId] = useState<string | null>(list[0]?.id ?? null);

    const update = (id: string, key: keyof ResumeProject, val: string) =>
        onChange({ ...data, projects: list.map((p) => (p.id === id ? { ...p, [key]: val } : p)) });

    const add = () => {
        const created = newItem();
        onChange({ ...data, projects: [...list, created] });
        setExpandedId(created.id);
    };

    const remove = (id: string) => onChange({ ...data, projects: list.filter((p) => p.id !== id) });

    const move = (from: number, to: number) => onChange({ ...data, projects: moveArrayItem(list, from, to) });

    return (
        <div className="space-y-3">
            {list.map((proj, idx) => {
                const title = proj.name.trim() || `Project #${idx + 1}`;
                const subtitle = proj.techStack.trim() || undefined;

                return (
                    <RepeatableCard
                        key={proj.id}
                        title={title}
                        subtitle={subtitle}
                        index={idx}
                        total={list.length}
                        isExpanded={expandedId === proj.id}
                        onToggleExpand={() => setExpandedId(expandedId === proj.id ? null : proj.id)}
                        onMoveUp={() => move(idx, idx - 1)}
                        onMoveDown={() => move(idx, idx + 1)}
                        onRemove={() => remove(proj.id)}
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Project Name">
                                <TextInput value={proj.name} onChange={(v) => update(proj.id, "name", v)} placeholder="TraceFlow" />
                            </FormField>
                            <FormField label="Link / Repo">
                                <TextInput value={proj.url} onChange={(v) => update(proj.id, "url", v)} placeholder="github.com/manikantaPitla/traceflow" />
                            </FormField>
                        </div>

                        <FormField label="Tech Stack" hint="Comma-separated">
                            <TextInput value={proj.techStack} onChange={(v) => update(proj.id, "techStack", v)} placeholder="TypeScript, Next.js, PostgreSQL" />
                        </FormField>

                        <FormField label="Highlights" hint="One bullet per line">
                            <TextArea
                                value={proj.description}
                                onChange={(v) => update(proj.id, "description", v)}
                                placeholder={"Built real-time request profiler supporting 50k+ spans/sec\nAdopted by 1,800+ developers with 95% test coverage"}
                                rows={3}
                            />
                        </FormField>
                    </RepeatableCard>
                );
            })}

            <AddEntryButton label="Add Project" onClick={add} />
        </div>
    );
}
