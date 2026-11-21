"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { Mail } from "lucide-react";
import { saveContact } from "../actions";

export default function ContactClient({ initialData }: { initialData: UnifiedPortfolioData }) {
  const [data, setData] = useState({
    eyebrow: initialData.contact.eyebrow,
    heading: initialData.contact.heading,
    description: initialData.contact.description,
    ctaLabel: initialData.contact.ctaLabel,
    footerNote: initialData.contact.footerNote,
  });

  const handleChange = (field: string, val: string) => {
    setData((prev) => ({ ...prev, [field]: val }));
  };

  const handleSave = async () => {
    await saveContact(data);
  };

  return (
    <CMSPageLayout
      eyebrow="Lead Generation & Inquiries"
      title="Contact Section"
      description="Manage the messaging, headings, submission button text, and footer copyright displayed on your public site."
      onAction={handleSave}
    >
      <CMSCard
        title="Contact Form Copy"
        description="Headings, subtitles, and call-to-action text displayed to prospective clients and recruiters."
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField
              label="Contact Eyebrow"
              value={data.eyebrow}
              hint='Small badge label e.g. "Let’s work together."'
              onChange={(e) => handleChange("eyebrow", e.target.value)}
            />
            <FormField
              label="Submit Button Text"
              value={data.ctaLabel}
              hint='Action text on form submit e.g. "Send a message"'
              onChange={(e) => handleChange("ctaLabel", e.target.value)}
            />
          </div>

          <FormField
            as="textarea"
            label="Main Heading"
            rows={2}
            value={data.heading}
            hint="Display heading. Supports \n for manual line breaks."
            onChange={(e) => handleChange("heading", e.target.value)}
          />

          <FormField
            as="textarea"
            label="Description Subtitle"
            rows={2}
            value={data.description}
            hint="Encouraging callout explaining response time and project scope."
            onChange={(e) => handleChange("description", e.target.value)}
          />

          <div className="p-4 rounded-lg bg-surface border border-border-custom flex items-start gap-3">
            <Mail size={18} className="text-accent mt-0.5 flex-shrink-0" />
            <div className="text-xs text-text-muted leading-relaxed">
              <span className="font-semibold text-foreground block mb-0.5">
                Email Delivery Engine
              </span>
              Messages submitted through this contact form are dispatched directly to your inbox via
              Web3Forms API.
            </div>
          </div>
        </div>
      </CMSCard>

      <CMSCard
        title="Footer Copyright Note"
        description="Additional text or disclaimer appended to the bottom copyright line in the site footer."
      >
        <FormField
          label="Footer Note"
          value={data.footerNote}
          placeholder="e.g. — Built with Next.js & TypeScript"
          hint="Appended after © {year} {Name}"
          onChange={(e) => handleChange("footerNote", e.target.value)}
        />
      </CMSCard>
    </CMSPageLayout>
  );
}
