"use client";

import { useState } from "react";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { Mail } from "lucide-react";
import { saveContact } from "../actions";

export default function Contact({ initialData }: { initialData: UnifiedPortfolioData }) {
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
      eyebrow="Contact"
      title="Contact Section"
      description="Contact form copy, call-to-action button, and footer note."
      onAction={handleSave}
    >
      <CMSCard
        title="Contact Form"
        description="Headings, description, and submit button text."
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField
              label="Eyebrow Text"
              value={data.eyebrow}
              onChange={(e) => handleChange("eyebrow", e.target.value)}
            />
            <FormField
              label="Submit Button Label"
              value={data.ctaLabel}
              onChange={(e) => handleChange("ctaLabel", e.target.value)}
            />
          </div>

          <FormField
            as="textarea"
            label="Heading"
            rows={2}
            value={data.heading}
            onChange={(e) => handleChange("heading", e.target.value)}
          />

          <FormField
            as="textarea"
            label="Description"
            rows={2}
            value={data.description}
            onChange={(e) => handleChange("description", e.target.value)}
          />

          <div className="p-4 rounded-lg bg-surface border border-border-custom flex items-start gap-3">
            <Mail size={18} className="text-accent mt-0.5 flex-shrink-0" />
            <div className="text-xs text-text-muted leading-relaxed">
              <span className="font-semibold text-foreground block mb-0.5">
                Email Delivery
              </span>
              Messages submitted through this contact form are dispatched directly to your inbox via
              Web3Forms API.
            </div>
          </div>
        </div>
      </CMSCard>

      <CMSCard
        title="Footer Note"
        description="Custom text displayed alongside copyright in the footer."
      >
        <FormField
          label="Footer Note"
          value={data.footerNote}
          placeholder="e.g. — Built with Next.js & TypeScript"
          onChange={(e) => handleChange("footerNote", e.target.value)}
        />
      </CMSCard>
    </CMSPageLayout>
  );
}
