"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import ImageUpload from "@/components/cms/ImageUpload";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { FileText, UploadCloud, Check } from "lucide-react";
import { GithubIcon } from "@/components/ui/SocialIcons";
import { saveProfile } from "../actions";

export default function ProfileClient({ initialData }: { initialData: UnifiedPortfolioData }) {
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

  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  const handleChange = (field: string, val: string) => {
    setData((prev) => ({ ...prev, [field]: val }));
  };

  const handleResumeUpload = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setResumeError("Please select a PDF document.");
      return;
    }
    setIsUploadingResume(true);
    setResumeError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("subfolder", "resume");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to upload resume to Cloudinary.");
      }

      const resData = await res.json();
      if (resData.url) {
        handleChange("resumeUrl", resData.url);
      }
    } catch (e) {
      setResumeError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleSave = async () => {
    await saveProfile(data);
  };

  return (
    <CMSPageLayout
      eyebrow="Identity & Credentials"
      title="Personal Profile"
      description="Manage your core personal identity, professional title, credentials, resume document, and avatar portrait."
      onAction={handleSave}
    >
      {/* ── Basic Info ── */}
      <CMSCard
        title="General Identity"
        description="Public personal and professional credentials displayed across the portfolio."
        action={
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-accent-soft text-accent border border-accent/20">
            Live Database
          </span>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField
            label="Full Legal Name"
            value={data.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />
          <FormField
            label="Preferred / Display Name"
            value={data.preferredName}
            hint="Used in conversational headings & welcome copy"
            onChange={(e) => handleChange("preferredName", e.target.value)}
          />
          <FormField
            label="Current Role / Title"
            value={data.role}
            onChange={(e) => handleChange("role", e.target.value)}
          />
          <FormField
            label="Location"
            value={data.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />
          <FormField
            label="Primary Contact Email"
            type="email"
            value={data.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />
          <FormField
            label="Work Availability Status"
            value={data.workStatus}
            hint="Displays live status pill badge in Hero"
            onChange={(e) => handleChange("workStatus", e.target.value)}
          />
          <FormField
            label="GitHub Username"
            value={data.githubUsername}
            icon={<GithubIcon size={14} />}
            hint="Powers real-time GitHub activity graph"
            onChange={(e) => handleChange("githubUsername", e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Resume Asset Management ── */}
      <CMSCard
        title="Resume Asset"
        description="Direct Cloudinary CDN document URL or static file path for downloading your resume."
      >
        <div className="space-y-4">
          <FormField
            label="Resume Document URL / File Path"
            value={data.resumeUrl}
            icon={<FileText size={14} />}
            hint="Cloudinary PDF link or file path (e.g. https://res.cloudinary.com/... or /resume.pdf)"
            onChange={(e) => handleChange("resumeUrl", e.target.value)}
          />

          <div className="p-4 rounded-lg bg-surface border border-border-custom flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Upload Resume to Cloudinary CDN
              </p>
              <p className="text-[11px] text-text-muted mt-0.5">
                Automatically host and serve PDF documents directly from Cloudinary CDN without
                keeping large assets in git.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-text-inverse text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer flex-shrink-0">
              <UploadCloud size={14} />
              {isUploadingResume ? "Uploading..." : "Upload PDF"}
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                disabled={isUploadingResume}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleResumeUpload(e.target.files[0]);
                  }
                }}
              />
            </label>
          </div>

          {resumeError && <p className="text-xs text-red-500 font-medium">{resumeError}</p>}
          {data.resumeUrl.startsWith("http") && (
            <p className="text-xs text-green-500 font-medium flex items-center gap-1">
              <Check size={14} /> Cloudinary CDN asset active:{" "}
              <a
                href={data.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="underline font-mono"
              >
                View document
              </a>
            </p>
          )}
        </div>
      </CMSCard>

      {/* ── Portrait Media ── */}
      <CMSCard
        title="Portrait Media"
        description="Avatar photo displayed in the Hero morphing frame and site navigation."
      >
        <ImageUpload
          label="Portrait Image (Hero / Monogram)"
          value={data.avatarUrl}
          onChange={(url) => handleChange("avatarUrl", url)}
          subfolder="avatar"
          aspectRatio="square"
          hint="Hosted on Cloudinary CDN, square aspect ratio"
        />
      </CMSCard>
    </CMSPageLayout>
  );
}
