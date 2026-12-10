"use client";

import { FolderKanban } from "lucide-react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import ListItemCard from "@/components/cms/ListItemCard";
import AddEntryButton from "@/components/cms/list/AddEntryButton";
import DeleteEntryDialog from "@/components/cms/list/DeleteEntryDialog";
import { useEntryList } from "@/components/cms/list/useEntryList";
import { displayNumberFor, newProject } from "@/components/cms/projects/defaults";
import ProjectFields from "@/components/cms/projects/ProjectFields";
import ProjectSummary from "@/components/cms/projects/ProjectSummary";
import ProjectThumb from "@/components/cms/projects/ProjectThumb";
import EmptyState from "@/components/cms/ui/EmptyState";
import type { ProjectItem } from "@/types/portfolio";
import { saveProjectsList } from "../actions";

export default function Projects({ initialProjects }: { initialProjects: ProjectItem[] }) {
  const list = useEntryList<ProjectItem>(initialProjects, { getTitle: (item) => item.title });
  const { items } = list;

  const addEntry = () => list.addEntry(newProject(items.length), { message: "New project added" });

  return (
    <CMSPageLayout
      title="Projects"
      description="Featured work, apps and open-source projects."
      onAction={async () => {
        await saveProjectsList(items);
      }}
      actions={<AddEntryButton label="Add project" onClick={addEntry} />}
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={20} />}
          title="No projects yet"
          description="Add a project to showcase your work."
          action={<AddEntryButton label="Add project" onClick={addEntry} />}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <ListItemCard
              key={index}
              leading={<ProjectThumb src={item.imageUrl} alt={item.title} dimmed={item.isHidden} />}
              title={item.title}
              subtitle={[item.category, item.year].filter(Boolean).join(" · ")}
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
                  displayNumber: displayNumberFor(items.length),
                  title: `${source.title} (copy)`,
                }))
              }
              onDelete={() => list.requestDelete(index)}
              summary={<ProjectSummary item={item} />}
            >
              <ProjectFields
                item={item}
                onChange={(field, value) => list.update(index, field, value)}
              />
            </ListItemCard>
          ))}
        </div>
      )}

      <DeleteEntryDialog
        title={list.pendingDeleteTitle}
        noun="project"
        description="This removes the project. Click Save changes afterwards to publish."
        onConfirm={list.confirmDelete}
        onCancel={list.cancelDelete}
      />
    </CMSPageLayout>
  );
}
