"use client";

import { FileText, Sparkles } from "lucide-react";
import type { ResumeData, ResumeTemplate } from "@/types/resume";
import ModernTemplate from "./templates/ModernTemplate";
import ClassicTemplate from "./templates/ClassicTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import { hasResumeContent } from "./templates/templateUtils";

interface Props {
    data: ResumeData;
    template: ResumeTemplate | null;
    onLoadSample?: () => void;
}

const FALLBACK_ACCENT = "#2563eb";
const FALLBACK_PRIMARY = "#111827";

export default function ResumePreview({ data, template, onLoadSample }: Props) {
    const accent = data.accentOverride || template?.accentColor || FALLBACK_ACCENT;
    const primary = template?.primaryColor ?? FALLBACK_PRIMARY;
    const isEmpty = !hasResumeContent(data);

    const templateProps = {
        data,
        accentColor: accent,
        primaryColor: primary,
        fontHeading: template?.fontHeading,
        fontBody: template?.fontBody,
    };

    const slug = template?.slug ?? "modern";

    return (
        <div id="resume-print-root" className="resume-preview-wrapper relative">
            {isEmpty ? (
                <div
                    className="bg-white text-gray-800 flex flex-col items-center justify-center text-center px-12 print:hidden"
                    style={{ width: "210mm", minHeight: "297mm", boxSizing: "border-box" }}
                >
                    <div className="w-12 h-12 rounded-2xl bg-gray-100 border border-gray-200 flex items-center justify-center mb-4 text-gray-500">
                        <FileText size={22} />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-1.5">Your A4 Canvas is Ready</h2>
                    <p className="text-sm text-gray-500 max-w-sm leading-relaxed mb-6">
                        Start filling your details in the editor to watch your resume take shape in real time, or load a sample to preview the layout
                        immediately.
                    </p>
                    {onLoadSample && (
                        <button
                            type="button"
                            onClick={onLoadSample}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                            style={{ backgroundColor: accent }}
                        >
                            <Sparkles size={14} />
                            Load Sample Resume
                        </button>
                    )}
                </div>
            ) : slug === "classic" ? (
                <ClassicTemplate {...templateProps} />
            ) : slug === "minimal" ? (
                <MinimalTemplate {...templateProps} />
            ) : (
                <ModernTemplate {...templateProps} />
            )}
        </div>
    );
}
