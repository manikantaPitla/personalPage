"use client";

import { useState } from "react";
import type { ResumeData, ResumeExperience } from "../../types";
import { AddEntryButton, FormField, moveArrayItem, RepeatableCard, TextArea, TextInput } from "./FormPrimitives";

interface Props {
    data: ResumeData;
    onChange: (data: ResumeData) => void;
}

function newItem(): ResumeExperience {
    return {
        id: crypto.randomUUID(),
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        location: "",
        description: "",
    };
}

export default function ExperienceForm({ data, onChange }: Props) {
    const list = data.experience;
    const [expandedId, setExpandedId] = useState<string | null>(list[0]?.id ?? null);

    const update = (id: string, key: keyof ResumeExperience, val: string) => {
        onChange({
            ...data,
            experience: list.map((e) => (e.id === id ? { ...e, [key]: val } : e)),
        });
    };

    const add = () => {
        const created = newItem();
        onChange({ ...data, experience: [...list, created] });
        setExpandedId(created.id);
    };

    const remove = (id: string) => onChange({ ...data, experience: list.filter((e) => e.id !== id) });

    const move = (from: number, to: number) => onChange({ ...data, experience: moveArrayItem(list, from, to) });

    return (
        <div className="space-y-3">
            {list.map((exp, idx) => {
                const isCurrent = !exp.endDate && Boolean(exp.startDate);
                const title = exp.role.trim() || `Position #${idx + 1}`;
                const subtitle = [exp.company, exp.location].filter(Boolean).join(" · ") || undefined;

                return (
                    <RepeatableCard
                        key={exp.id}
                        title={title}
                        subtitle={subtitle}
                        index={idx}
                        total={list.length}
                        isExpanded={expandedId === exp.id}
                        onToggleExpand={() => setExpandedId(expandedId === exp.id ? null : exp.id)}
                        onMoveUp={() => move(idx, idx - 1)}
                        onMoveDown={() => move(idx, idx + 1)}
                        onRemove={() => remove(exp.id)}
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Job Title">
                                <TextInput value={exp.role} onChange={(v) => update(exp.id, "role", v)} placeholder="Software Engineer" />
                            </FormField>
                            <FormField label="Company">
                                <TextInput value={exp.company} onChange={(v) => update(exp.id, "company", v)} placeholder="CloudScale Systems" />
                            </FormField>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Start Date" hint="YYYY-MM">
                                <TextInput value={exp.startDate} onChange={(v) => update(exp.id, "startDate", v)} placeholder="2022-06" />
                            </FormField>
                            <FormField label="End Date" hint="YYYY-MM">
                                <TextInput value={exp.endDate} onChange={(v) => update(exp.id, "endDate", v)} placeholder={isCurrent ? "Present" : "2024-08"} />
                            </FormField>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                            <label className="inline-flex items-center gap-2 text-xs text-text-muted cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={exp.endDate === ""}
                                    onChange={(e) => {
                                        update(exp.id, "endDate", e.target.checked ? "" : "2024-01");
                                    }}
                                    className="rounded border-border-custom accent-accent cursor-pointer"
                                />
                                Currently working here
                            </label>
                        </div>

                        <FormField label="Location">
                            <TextInput value={exp.location} onChange={(v) => update(exp.id, "location", v)} placeholder="Hyderabad, India / Remote" />
                        </FormField>

                        <FormField label="Impact & Achievements" hint="One bullet per line">
                            <TextArea
                                value={exp.description}
                                onChange={(v) => update(exp.id, "description", v)}
                                placeholder={"Reduced API latency by 40% via query optimization\nLed migration from REST to GraphQL across 3 services"}
                                rows={4}
                            />
                        </FormField>
                    </RepeatableCard>
                );
            })}

            <AddEntryButton label="Add Experience" onClick={add} />
        </div>
    );
}
