import { getResumeTemplates } from "../actions";
import TemplateManager from "./TemplateManager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Resume Templates — CMS" };

export default async function TemplatesPage() {
    const templates = await getResumeTemplates();
    return <TemplateManager initial={templates} />;
}
