"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { saveContact } from "../actions";

export default function Contact({ initialData }: { initialData: UnifiedPortfolioData }) {
  const { contact } = initialData;
  const [data, setData] = useState({
    eyebrow: contact.eyebrow,
    heading: contact.heading,
    description: contact.description,
    ctaLabel: contact.ctaLabel,
    footerNote: contact.footerNote,
  });

  const set = (field: keyof typeof data) => (value: string) =>
    setData((prev) => ({ ...prev, [field]: value }));

  return (
    <CMSPageLayout
      title="Contact"
      description="Copy for the contact section and the footer."
      onAction={async () => {
        await saveContact(data);
      }}
    >
      <CMSCard
        title="Contact section"
        description="The headline, text and button of the contact form."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Tagline"
              value={data.eyebrow}
              placeholder="e.g. Get in touch"
              onChange={(e) => set("eyebrow")(e.target.value)}
            />
            <FormField
              label="Submit button label"
              value={data.ctaLabel}
              placeholder="e.g. Send message"
              onChange={(e) => set("ctaLabel")(e.target.value)}
            />
          </div>
          <FormField
            as="textarea"
            label="Headline"
            hint="Press Enter for a line break."
            rows={2}
            value={data.heading}
            placeholder="Let's work together."
            onChange={(e) => set("heading")(e.target.value)}
          />
          <FormField
            as="textarea"
            label="Description"
            rows={3}
            value={data.description}
            placeholder="Have a project or role in mind? Drop me a line."
            onChange={(e) => set("description")(e.target.value)}
          />
        </div>
      </CMSCard>

      <CMSCard title="Footer" description="Text shown beside your name and the year in the footer.">
        <div className="space-y-4">
          <FormField
            label="Footer note"
            value={data.footerNote}
            placeholder="e.g. Designed and built with Next.js"
            onChange={(e) => set("footerNote")(e.target.value)}
          />
          <div className="rounded-lg border border-border-custom bg-surface-elevated/50 px-4 py-3 text-[13px]">
            <p className="mb-1 text-xs text-text-muted">Preview</p>
            <p className="text-foreground">
              © {new Date().getFullYear()} {initialData.name}{" "}
              <span className="text-accent">{data.footerNote || "All rights reserved"}</span>
            </p>
          </div>
        </div>
      </CMSCard>
    </CMSPageLayout>
  );
}
