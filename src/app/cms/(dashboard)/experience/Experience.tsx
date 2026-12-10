"use client";

import { Briefcase } from "lucide-react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import ListItemCard from "@/components/cms/ListItemCard";
import ExperienceFields from "@/components/cms/experience/ExperienceFields";
import { newExperience } from "@/components/cms/experience/defaults";
import AddEntryButton from "@/components/cms/list/AddEntryButton";
import DeleteEntryDialog from "@/components/cms/list/DeleteEntryDialog";
import RichSummary from "@/components/cms/list/RichSummary";
import { useEntryList } from "@/components/cms/list/useEntryList";
import EmptyState from "@/components/cms/ui/EmptyState";
import type { ExperienceItem } from "@/types/portfolio";
import { saveExperienceList } from "../actions";

export default function Experience({ initialItems }: { initialItems: ExperienceItem[] }) {
  const list = useEntryList<ExperienceItem>(initialItems, { getTitle: (item) => item.title });
  const { items } = list;

  const addEntry = () => list.addEntry(newExperience(), { message: "New position added" });

  return (
    <CMSPageLayout
      title="Work experience"
      description="Your roles and career timeline."
      onAction={async () => {
        await saveExperienceList(items);
      }}
      actions={<AddEntryButton label="Add position" onClick={addEntry} />}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<Briefcase size={20} />}
          title="No positions yet"
          description="Add a role to build your career timeline."
          action={<AddEntryButton label="Add position" onClick={addEntry} />}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <ListItemCard
              key={index}
              title={item.title}
              subtitle={[item.organization, item.year].filter(Boolean).join(" · ")}
              hidden={item.isHidden}
              onVisibleChange={(visible) => list.update(index, "isHidden", !visible)}
              expanded={list.expandedIndex === index}
              onExpandedChange={(open) => list.setExpanded(index, open)}
              canMoveUp={index > 0}
              canMoveDown={index < items.length - 1}
              onMoveUp={() => list.moveEntry(index, index - 1)}
              onMoveDown={() => list.moveEntry(index, index + 1)}
              onDuplicate={() =>
                list.duplicateEntry(index, (source) => ({
                  ...source,
                  title: `${source.title} (copy)`,
                }))
              }
              onDelete={() => list.requestDelete(index)}
              summary={<RichSummary html={item.description} />}
            >
              <ExperienceFields
                item={item}
                onChange={(field, value) => list.update(index, field, value)}
              />
            </ListItemCard>
          ))}
        </div>
      )}

      <DeleteEntryDialog
        title={list.pendingDeleteTitle}
        noun="position"
        description="This removes the position. Click Save changes afterwards to publish."
        onConfirm={list.confirmDelete}
        onCancel={list.cancelDelete}
      />
    </CMSPageLayout>
  );
}
