"use client";

import { useState } from "react";
import type { ResumeData, ResumeEducation } from "@/types/resume";
import { AddEntryButton, FormField, moveArrayItem, RepeatableCard, TextArea, TextInput } from "./FormPrimitives";

interface Props {
    data: ResumeData;
    onChange: (data: ResumeData) => void;
}

function newItem(): ResumeEducation {
    return {
        id: crypto.randomUUID(),
        institution: "",
        degree: "",
        field: "",
        startDate: "",
        endDate: "",
        gpa: "",
        description: "",
    };
}

export default function EducationForm({ data, onChange }: Props) {
    const list = data.education;
    const [expandedId, setExpandedId] = useState<string | null>(list[0]?.id ?? null);

    const update = (id: string, key: keyof ResumeEducation, val: string) =>
        onChange({ ...data, education: list.map((e) => (e.id === id ? { ...e, [key]: val } : e)) });

    const add = () => {
        const created = newItem();
        onChange({ ...data, education: [...list, created] });
        setExpandedId(created.id);
    };

    const remove = (id: string) => onChange({ ...data, education: list.filter((e) => e.id !== id) });

    const move = (from: number, to: number) => onChange({ ...data, education: moveArrayItem(list, from, to) });

    return (
        <div className="space-y-3">
            {list.map((edu, idx) => {
                const title = edu.institution.trim() || `Education #${idx + 1}`;
                const subtitle = [edu.degree, edu.field].filter(Boolean).join(", ") || undefined;

                return (
                    <RepeatableCard
                        key={edu.id}
                        title={title}
                        subtitle={subtitle}
                        index={idx}
                        total={list.length}
                        isExpanded={expandedId === edu.id}
                        onToggleExpand={() => setExpandedId(expandedId === edu.id ? null : edu.id)}
                        onMoveUp={() => move(idx, idx - 1)}
                        onMoveDown={() => move(idx, idx + 1)}
                        onRemove={() => remove(edu.id)}
                    >
                        <FormField label="Institution">
                            <TextInput
                                value={edu.institution}
                                onChange={(v) => update(edu.id, "institution", v)}
                                placeholder="University of California, Davis"
                            />
                        </FormField>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Degree">
                                <TextInput value={edu.degree} onChange={(v) => update(edu.id, "degree", v)} placeholder="B.S." />
                            </FormField>
                            <FormField label="Field of Study">
                                <TextInput value={edu.field} onChange={(v) => update(edu.id, "field", v)} placeholder="Computer Science" />
                            </FormField>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                            <FormField label="Start">
                                <TextInput value={edu.startDate} onChange={(v) => update(edu.id, "startDate", v)} placeholder="2016-09" />
                            </FormField>
                            <FormField label="End">
                                <TextInput value={edu.endDate} onChange={(v) => update(edu.id, "endDate", v)} placeholder="2020-06" />
                            </FormField>
                            <FormField label="GPA">
                                <TextInput value={edu.gpa} onChange={(v) => update(edu.id, "gpa", v)} placeholder="3.85" />
                            </FormField>
                        </div>

                        <FormField label="Coursework / Honors">
                            <TextArea
                                value={edu.description}
                                onChange={(v) => update(edu.id, "description", v)}
                                placeholder="Dean's List · Distributed Systems, Algorithms"
                                rows={2}
                            />
                        </FormField>
                    </RepeatableCard>
                );
            })}

            <AddEntryButton label="Add Education" onClick={add} />
        </div>
    );
}
