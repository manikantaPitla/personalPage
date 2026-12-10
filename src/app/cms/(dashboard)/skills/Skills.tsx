"use client";

import { Wrench } from "lucide-react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import ListItemCard from "@/components/cms/ListItemCard";
import AddEntryButton from "@/components/cms/list/AddEntryButton";
import DeleteEntryDialog from "@/components/cms/list/DeleteEntryDialog";
import { useEntryList } from "@/components/cms/list/useEntryList";
import SkillChipsEditor from "@/components/cms/skills/SkillChipsEditor";
import EmptyState from "@/components/cms/ui/EmptyState";
import type { SkillGroup } from "@/types/portfolio";
import { saveSkillsList } from "../actions";

const newGroup = (): SkillGroup => ({ title: "New category", skills: [] });

const skillCount = (group: SkillGroup): string =>
  `${group.skills.length} ${group.skills.length === 1 ? "skill" : "skills"}`;

export default function Skills({ initialGroups }: { initialGroups: SkillGroup[] }) {
  const list = useEntryList<SkillGroup>(initialGroups, { getTitle: (group) => group.title });
  const { items } = list;

  const addEntry = () => list.addEntry(newGroup(), { position: "end" });

  return (
    <CMSPageLayout
      title="Skills"
      description="Group your technical skills by category."
      onAction={async () => {
        await saveSkillsList(items);
      }}
      actions={<AddEntryButton label="Add category" onClick={addEntry} />}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<Wrench size={20} />}
          title="No skill categories yet"
          description="Create a category such as Front-end, then add your skills to it."
          action={<AddEntryButton label="Add category" onClick={addEntry} />}
        />
      ) : (
        <div className="space-y-3">
          {items.map((group, index) => (
            <ListItemCard
              key={index}
              title={group.title}
              subtitle={skillCount(group)}
              expanded={list.expandedIndex === index}
              onExpandedChange={(open) => list.setExpanded(index, open)}
              canMoveUp={index > 0}
              canMoveDown={index < items.length - 1}
              onMoveUp={() => list.moveEntry(index, index - 1)}
              onMoveDown={() => list.moveEntry(index, index + 1)}
              onDuplicate={() =>
                list.duplicateEntry(index, (source) => ({
                  title: `${source.title} (copy)`,
                  skills: [...source.skills],
                }))
              }
              onDelete={() => list.requestDelete(index)}
              summary={
                group.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-border-custom bg-background px-2 py-0.5 text-xs text-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : undefined
              }
            >
              <FormField
                label="Category name"
                value={group.title}
                placeholder="e.g. Front-end"
                onChange={(e) => list.update(index, "title", e.target.value)}
              />
              <SkillChipsEditor
                skills={group.skills}
                onChange={(skills) => list.update(index, "skills", skills)}
              />
            </ListItemCard>
          ))}
        </div>
      )}

      <DeleteEntryDialog
        title={list.pendingDeleteTitle}
        noun="category"
        description="This removes the category and its skills. Click Save changes afterwards to publish."
        onConfirm={list.confirmDelete}
        onCancel={list.cancelDelete}
      />
    </CMSPageLayout>
  );
}
