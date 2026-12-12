"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { ResumeData, ResumeSkillGroup } from "@/types/resume";
import { AddEntryButton, moveArrayItem, TextInput } from "./FormPrimitives";

interface Props {
    data: ResumeData;
    onChange: (data: ResumeData) => void;
}

function newItem(): ResumeSkillGroup {
    return { id: crypto.randomUUID(), label: "", skills: "" };
}

export default function SkillsForm({ data, onChange }: Props) {
    const list = data.skillGroups;

    const update = (id: string, key: keyof ResumeSkillGroup, val: string) =>
        onChange({ ...data, skillGroups: list.map((s) => (s.id === id ? { ...s, [key]: val } : s)) });

    const add = () => onChange({ ...data, skillGroups: [...list, newItem()] });
    const remove = (id: string) => onChange({ ...data, skillGroups: list.filter((s) => s.id !== id) });
    const move = (from: number, to: number) => onChange({ ...data, skillGroups: moveArrayItem(list, from, to) });

    return (
        <div className="space-y-3">
            <p className="text-xs text-text-muted">Group skills by category. Enter skills separated by commas.</p>

            {list.map((group, idx) => (
                <div key={group.id} className="p-3 rounded-xl border border-border-custom bg-background/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-text-muted">Category #{idx + 1}</span>
                        <div className="flex items-center gap-0.5">
                            <button
                                type="button"
                                onClick={() => move(idx, idx - 1)}
                                disabled={idx === 0}
                                className="p-1 rounded text-text-muted hover:text-foreground disabled:opacity-25 cursor-pointer"
                                title="Move up"
                            >
                                <ArrowUp size={12} />
                            </button>
                            <button
                                type="button"
                                onClick={() => move(idx, idx + 1)}
                                disabled={idx === list.length - 1}
                                className="p-1 rounded text-text-muted hover:text-foreground disabled:opacity-25 cursor-pointer"
                                title="Move down"
                            >
                                <ArrowDown size={12} />
                            </button>
                            <button
                                type="button"
                                onClick={() => remove(group.id)}
                                className="p-1 rounded text-text-muted hover:text-red-500 cursor-pointer"
                                title="Delete category"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                        <div className="sm:col-span-2">
                            <TextInput value={group.label} onChange={(v) => update(group.id, "label", v)} placeholder="Frontend" />
                        </div>
                        <div className="sm:col-span-3">
                            <TextInput value={group.skills} onChange={(v) => update(group.id, "skills", v)} placeholder="React, TypeScript, Next.js" />
                        </div>
                    </div>
                </div>
            ))}

            <AddEntryButton label="Add Skill Category" onClick={add} />
        </div>
    );
}
