"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import AssetField from "@/components/cms/asset/AssetField";
import { GithubIcon } from "@/components/ui/SocialIcons";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { saveProfile } from "../actions";

export default function Profile({ initialData }: { initialData: UnifiedPortfolioData }) {
  const [data, setData] = useState({
    name: initialData.name,
    preferredName: initialData.preferredName,
    role: initialData.role,
    email: initialData.email,
    location: initialData.location,
    workStatus: initialData.workStatus,
    githubUsername: initialData.githubUsername,
    resumeUrl: initialData.resumeUrl,
    avatarUrl: initialData.avatarUrl,
  });

  const set = (field: keyof typeof data) => (value: string) =>
    setData((prev) => ({ ...prev, [field]: value }));

  return (
    <CMSPageLayout
      title="Profile"
      description="Your details, resume and photo."
      onAction={async () => {
        await saveProfile(data);
      }}
    >
      <CMSCard title="Personal details" description="Shown across the site and in link previews.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Full name"
            value={data.name}
            onChange={(e) => set("name")(e.target.value)}
          />
          <FormField
            label="Display name"
            hint="How you'd like to be addressed, e.g. in greetings."
            value={data.preferredName}
            onChange={(e) => set("preferredName")(e.target.value)}
          />
          <FormField label="Role" value={data.role} onChange={(e) => set("role")(e.target.value)} />
          <FormField
            label="Location"
            value={data.location}
            onChange={(e) => set("location")(e.target.value)}
          />
          <FormField
            label="Email"
            type="email"
            value={data.email}
            onChange={(e) => set("email")(e.target.value)}
          />
          <FormField
            label="Availability"
            hint="For example: Open to opportunities."
            value={data.workStatus}
            onChange={(e) => set("workStatus")(e.target.value)}
          />
          <FormField
            label="GitHub username"
            value={data.githubUsername}
            icon={<GithubIcon size={14} />}
            onChange={(e) => set("githubUsername")(e.target.value)}
          />
        </div>
      </CMSCard>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <CMSCard title="Resume" description="The PDF visitors download from your site.">
          <AssetField
            kind="pdf"
            label="Resume PDF"
            value={data.resumeUrl}
            onChange={set("resumeUrl")}
            subfolder="resume"
          />
        </CMSCard>

        <CMSCard title="Avatar" description="Used in the hero and the navigation bar.">
          <AssetField
            kind="image"
            label="Profile photo"
            value={data.avatarUrl}
            onChange={set("avatarUrl")}
            subfolder="avatar"
            libraryFolder="about"
            aspectRatio="square"
          />
        </CMSCard>
      </div>
    </CMSPageLayout>
  );
}
