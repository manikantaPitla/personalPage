"use client";

import { useState } from "react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import { useDirtyState } from "@/hooks/useDirtyState";
import { saveContact } from "../../actions/portfolio.actions";
import type { UnifiedPortfolioData } from "../../types";

export default function ContactEditor({ initialData }: { initialData: UnifiedPortfolioData }) {
    const [data, setData] = useState({
        eyebrow: initialData.contact.eyebrow,
        heading: initialData.contact.heading,
        description: initialData.contact.description,
        ctaLabel: initialData.contact.ctaLabel,
        footerNote: initialData.contact.footerNote,
    });

    const { isDirty, markSaved } = useDirtyState(data);

    const handleChange = (field: keyof typeof data, val: string) => {
        setData((prev) => ({ ...prev, [field]: val }));
    };

    const currentYear = new Date().getFullYear();

    return (
        <CMSPageLayout
            eyebrow="Contact"
            title="Contact & Footer"
            description="Contact form copy and footer signature."
            hasChanges={isDirty}
            onSave={async () => {
                await saveContact(data);
                markSaved(data);
            }}
        >
            <CMSCard title="Contact Section Content" description="The headline, description, and action button displayed on your public contact section.">
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormField
                            label="Section Eyebrow"
                            value={data.eyebrow}
                            placeholder="e.g. GET IN TOUCH"
                            onChange={(e) => handleChange("eyebrow", e.target.value)}
                        />
                        <FormField
                            label="Submit Button Label"
                            value={data.ctaLabel}
                            placeholder="e.g. Send Message"
                            onChange={(e) => handleChange("ctaLabel", e.target.value)}
                        />
                    </div>

                    <div>
                        <FormField
                            as="textarea"
                            label="Main Headline"
                            rows={2}
                            value={data.heading}
                            placeholder="e.g. Let's work together.&#10;Have a project in mind?"
                            onChange={(e) => handleChange("heading", e.target.value)}
                        />
                        <p className="text-[11px] text-text-muted/70 mt-1 font-mono">Supports multi-line headlines (press Enter to create a new line).</p>
                    </div>

                    <FormField
                        as="textarea"
                        label="Supporting Description"
                        rows={3}
                        value={data.description}
                        placeholder="e.g. Have a project or role in mind? Drop me a line and I'll get back to you shortly."
                        onChange={(e) => handleChange("description", e.target.value)}
                    />
                </div>
            </CMSCard>

            <CMSCard title="Footer Signature" description="Custom text displayed beside your name and copyright year in the footer.">
                <div className="space-y-4">
                    <FormField
                        label="Footer Note / Byline"
                        value={data.footerNote}
                        placeholder="e.g. — Designed & Built with Next.js"
                        onChange={(e) => handleChange("footerNote", e.target.value)}
                    />

                    <div className="p-3.5 rounded-lg bg-surface border border-border-custom text-xs font-mono text-text-muted">
                        <span className="text-[10px] uppercase font-semibold text-text-muted/60 block mb-1">Footer Line Output:</span>
                        <span className="text-foreground">
                            © {currentYear} {initialData.name} <span className="text-accent">{data.footerNote}</span>
                        </span>
                    </div>
                </div>
            </CMSCard>
        </CMSPageLayout>
    );
}
