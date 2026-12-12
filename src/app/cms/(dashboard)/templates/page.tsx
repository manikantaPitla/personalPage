import type { Metadata } from "next";
import { getResumeTemplates } from "@/features/resume-builder/actions/template.actions";
import TemplateManagerView from "@/features/resume-builder/components/TemplateManagerView";

export const metadata: Metadata = { title: "Resume Templates — CMS" };

export default async function TemplatesPage() {
    const templates = await getResumeTemplates();
    return <TemplateManagerView initial={templates} />;
}
