"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import ImageUpload from "@/components/cms/ImageUpload";
import TiptapEditor from "@/components/cms/TiptapEditor";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { saveAbout } from "../actions";

export default function AboutClient({ initialData }: { initialData: UnifiedPortfolioData }) {
  const [data, setData] = useState({
    lead: initialData.about.lead,
    content: initialData.about.content,
    contentSecondary: initialData.about.contentSecondary || "",
    photoUrl: initialData.about.photoUrl || "",
  });

  const handleChange = (field: string, val: string) => {
    setData((prev) => ({ ...prev, [field]: val }));
  };

  const handleSave = async () => {
    await saveAbout(data);
  };

  return (
    <CMSPageLayout
      eyebrow="Biography & Narrative"
      title="About Section"
      description="Tell your personal backstory, core engineering philosophy, and showcase your profile illustration."
      onAction={handleSave}
    >
      <CMSCard
        title="Illustration & Visual Asset"
        description="Developer portrait or vector illustration displayed on the About section card."
      >
        <ImageUpload
          label="About Developer Photo / Illustration"
          value={data.photoUrl}
          onChange={(url) => handleChange("photoUrl", url)}
          subfolder="about"
          aspectRatio="square"
          hint="Hosted on Cloudinary CDN"
        />
      </CMSCard>

      <CMSCard
        title="Narrative Story"
        description="Craft a high-impact narrative describing your experience, values, and engineering approach."
      >
        <div className="space-y-6">
          <TiptapEditor
            label="Lead Headline Paragraph"
            value={data.lead}
            onChange={(html) => handleChange("lead", html)}
            placeholder="A compelling, memorable introduction highlighting your core focus..."
            hint="Prominent introductory paragraph rendered in emphasized display weight"
            minHeight="min-h-[100px]"
          />

          <TiptapEditor
            label="Core Narrative Content"
            value={data.content}
            onChange={(html) => handleChange("content", html)}
            placeholder="Detailed background, technical journey, key milestones, and problem-solving mindset..."
            hint="Supports rich styling: lists, bold, italics, and inline links"
            minHeight="min-h-[160px]"
          />

          <TiptapEditor
            label="Secondary Narrative / Philosophy (Optional)"
            value={data.contentSecondary}
            onChange={(html) => handleChange("contentSecondary", html)}
            placeholder="Side projects, community involvement, team leadership, or personal passions..."
            hint="Appended as a secondary contextual block"
            minHeight="min-h-[100px]"
          />
        </div>
      </CMSCard>
    </CMSPageLayout>
  );
}
