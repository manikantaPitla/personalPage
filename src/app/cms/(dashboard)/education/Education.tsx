"use client";

import { GraduationCap } from "lucide-react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import ListItemCard from "@/components/cms/ListItemCard";
import EducationFields from "@/components/cms/education/EducationFields";
import { newEducation } from "@/components/cms/education/defaults";
import AddEntryButton from "@/components/cms/list/AddEntryButton";
import DeleteEntryDialog from "@/components/cms/list/DeleteEntryDialog";
import RichSummary from "@/components/cms/list/RichSummary";
import { useEntryList } from "@/components/cms/list/useEntryList";
import EmptyState from "@/components/cms/ui/EmptyState";
import type { EducationItem } from "@/types/portfolio";
import { saveEducationList } from "../actions";

export default function Education({ initialItems }: { initialItems: EducationItem[] }) {
  const list = useEntryList<EducationItem>(initialItems, { getTitle: (item) => item.title });
  const { items } = list;

  const addEntry = () => list.addEntry(newEducation(), { message: "New education entry added" });

  return (
    <CMSPageLayout
      title="Education"
      description="Degrees, certifications and training."
      onAction={async () => {
        await saveEducationList(items);
      }}
      actions={<AddEntryButton label="Add education" onClick={addEntry} />}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<GraduationCap size={20} />}
          title="No education yet"
          description="Add a degree or certification to show on your site."
          action={<AddEntryButton label="Add education" onClick={addEntry} />}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <ListItemCard
              key={index}
              title={item.title}
              subtitle={[item.institution, item.year].filter(Boolean).join(" · ")}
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
              <EducationFields
                item={item}
                onChange={(field, value) => list.update(index, field, value)}
              />
            </ListItemCard>
          ))}
        </div>
      )}

      <DeleteEntryDialog
        title={list.pendingDeleteTitle}
        noun="entry"
        description="This removes the education entry. Click Save changes afterwards to publish."
        onConfirm={list.confirmDelete}
        onCancel={list.cancelDelete}
      />
    </CMSPageLayout>
  );
}
