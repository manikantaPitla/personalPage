import { ExternalLink } from "lucide-react";
import FormField from "@/components/cms/FormField";
import ImageUpload from "@/components/cms/ImageUpload";
import TiptapEditor from "@/components/cms/TiptapEditor";
import { GithubIcon } from "@/components/ui/SocialIcons";
import type { ProjectItem } from "@/types/portfolio";

interface ProjectFieldsProps {
  item: ProjectItem;
  onChange: <K extends keyof ProjectItem>(field: K, value: ProjectItem[K]) => void;
}

export default function ProjectFields({ item, onChange }: ProjectFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          label="Title"
          value={item.title}
          onChange={(e) => onChange("title", e.target.value)}
          className="sm:col-span-2"
        />
        <FormField
          label="Year"
          value={item.year}
          onChange={(e) => onChange("year", e.target.value)}
        />
        <FormField
          label="Category"
          hint="A short line under the title, such as the stack."
          value={item.category}
          onChange={(e) => onChange("category", e.target.value)}
          className="sm:col-span-3"
        />
      </div>

      <TiptapEditor
        label="Description"
        value={item.description || ""}
        onChange={(html) => onChange("description", html)}
        placeholder="Describe the architecture, features and technical highlights..."
        minHeight="min-h-[100px]"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Live URL"
          value={item.liveUrl}
          icon={<ExternalLink size={14} />}
          onChange={(e) => onChange("liveUrl", e.target.value)}
        />
        <FormField
          label="GitHub URL"
          value={item.githubUrl}
          icon={<GithubIcon size={14} />}
          onChange={(e) => onChange("githubUrl", e.target.value)}
        />
      </div>

      <ImageUpload
        label="Preview image"
        value={item.imageUrl}
        onChange={(url) => onChange("imageUrl", url)}
        subfolder="projects"
        aspectRatio="video"
      />
    </>
  );
}
