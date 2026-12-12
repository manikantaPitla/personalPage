import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Resume Builder",
    description: "Build and download your resume for free. No sign-in required. Your data stays in your browser session only.",
    robots: { index: true, follow: true },
};

export default function ResumeBuilderLayout({ children }: { children: React.ReactNode }) {
    return children;
}
