"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import ImageUpload from "@/components/cms/ImageUpload";
import TiptapEditor from "@/components/cms/TiptapEditor";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { saveAbout } from "../actions";

export default function About({ initialData }: { initialData: UnifiedPortfolioData }) {
  const { about } = initialData;
  const [data, setData] = useState({
    lead: about.lead,
    content: about.content,
    contentSecondary: about.contentSecondary || "",
    photoUrl: about.photoUrl || "",
  });

  const set = (field: keyof typeof data) => (value: string) =>
    setData((prev) => ({ ...prev, [field]: value }));

  return (
    <CMSPageLayout
      title="About"
      description="Your story, approach and photo."
      width="wide"
      onAction={async () => {
        await saveAbout(data);
      }}
    >
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <CMSCard
          title="Biography"
          description="Your background, journey and the way you work."
          className="lg:col-span-2"
        >
          <div className="space-y-5">
            <TiptapEditor
              label="Lead paragraph"
              value={data.lead}
              onChange={set("lead")}
              placeholder="An opening line that sums up your focus..."
              minHeight="min-h-[100px]"
            />
            <TiptapEditor
              label="Main content"
              value={data.content}
              onChange={set("content")}
              placeholder="Your journey, milestones and how you solve problems..."
              minHeight="min-h-[160px]"
            />
            <TiptapEditor
              label="Additional content (optional)"
              value={data.contentSecondary}
              onChange={set("contentSecondary")}
              placeholder="Side projects, values or interests..."
              minHeight="min-h-[100px]"
            />
          </div>
        </CMSCard>

        <CMSCard title="Photo" description="Shown beside your biography.">
          <ImageUpload
            label="About photo"
            value={data.photoUrl}
            onChange={set("photoUrl")}
            subfolder="about"
          />
        </CMSCard>
      </div>
    </CMSPageLayout>
  );
}
