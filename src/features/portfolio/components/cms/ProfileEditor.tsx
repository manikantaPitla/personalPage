"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, Eye, FileText, User } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import CMSPageLayout from "@/components/cms/CMSPageLayout";
import FormField from "@/components/cms/FormField";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { GithubIcon } from "@/components/ui/SocialIcons";
import { useDirtyState } from "@/hooks/useDirtyState";
import { saveProfile } from "../../actions/portfolio.actions";
import type { UnifiedPortfolioData } from "../../types";
import ProfileAssetCard from "./ProfileAssetCard";

export default function ProfileEditor({ initialData }: { initialData: UnifiedPortfolioData }) {
    const [data, setData] = useState({
        name: initialData.name,
        preferredName: initialData.preferredName,
        role: initialData.role,
        email: initialData.email,
        location: initialData.location,
        workStatus: initialData.workStatus,
        githubUsername: initialData.githubUsername,
        logoText: initialData.logoText || "",
        resumeUrl: initialData.resumeUrl,
        avatarUrl: initialData.avatarUrl,
    });
    const [isAvatarPreviewOpen, setIsAvatarPreviewOpen] = useState(false);
    const { isDirty, markSaved } = useDirtyState(data);

    const handleChange = (field: keyof typeof data, val: string) => {
        setData((prev) => ({ ...prev, [field]: val }));
    };

    const resumeFileName = data.resumeUrl ? decodeURIComponent(data.resumeUrl.split("/").pop() || "Resume.pdf") : "";

    return (
        <CMSPageLayout
            eyebrow="Profile"
            title="Personal Profile"
            description="Manage your personal details, credentials, resume, and avatar."
            hasChanges={isDirty}
            onSave={async () => {
                await saveProfile(data);
                markSaved(data);
            }}
        >
            <CMSCard title="Personal Details" description="Basic information displayed across your portfolio.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <FormField label="Full Name" value={data.name} onChange={(e) => handleChange("name", e.target.value)} />
                    <FormField label="Display Name" value={data.preferredName} onChange={(e) => handleChange("preferredName", e.target.value)} />
                    <FormField label="Role / Title" value={data.role} onChange={(e) => handleChange("role", e.target.value)} />
                    <FormField label="Location" value={data.location} onChange={(e) => handleChange("location", e.target.value)} />
                    <FormField label="Email" type="email" value={data.email} onChange={(e) => handleChange("email", e.target.value)} />
                    <FormField label="Work Status" value={data.workStatus} onChange={(e) => handleChange("workStatus", e.target.value)} />
                    <FormField
                        label="GitHub Username"
                        value={data.githubUsername}
                        icon={<GithubIcon size={14} />}
                        onChange={(e) => handleChange("githubUsername", e.target.value)}
                    />
                    <FormField
                        label="Logo Text / Monogram"
                        value={data.logoText}
                        placeholder="e.g. MP (Defaults to name initials if empty)"
                        onChange={(e) => handleChange("logoText", e.target.value)}
                    />
                </div>
            </CMSCard>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ProfileAssetCard
                    title="Resume"
                    description="PDF asset downloaded by recruiters and visitors."
                    value={data.resumeUrl}
                    onChange={(url) => handleChange("resumeUrl", url)}
                    accept="pdf"
                    fileAcceptAttr=".pdf,application/pdf"
                    uploadSubfolder="resume"
                    pickerFolder="resume"
                    pickerTitle="Choose Resume PDF from Media Library"
                    pickerSuccessMessage="Resume selected from Media Library!"
                    uploadSuccessTitle="Resume updated"
                    uploadSuccessDescription="PDF uploaded to Cloudinary successfully."
                    uploadErrorTitle="Resume upload failed"
                    uploadingLabel="Uploading PDF to Cloudinary CDN..."
                    confirmTitle="Remove Resume?"
                    confirmDescription="This will remove the resume link from your profile. Save changes to publish."
                    removeTitle="Remove resume"
                    emptyTitle="Drop your Resume PDF here or choose an option"
                    emptyDescription={
                        <>
                            PDF documents automatically stored under folder <span className="font-mono text-accent">portfolio-page/resume</span>
                        </>
                    }
                    emptyIcon={<FileText size={20} />}
                    headerAction={
                        data.resumeUrl ? (
                            <a
                                href={data.resumeUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-text-muted hover:text-foreground inline-flex items-center gap-1 font-medium"
                            >
                                <ExternalLink size={12} /> Preview
                            </a>
                        ) : null
                    }
                    renderPopulatedSummary={() => (
                        <div className="flex items-start gap-3.5">
                            <div className="w-11 h-11 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 flex flex-col items-center justify-center flex-shrink-0">
                                <FileText size={18} />
                                <span className="text-[8px] font-mono font-bold leading-none mt-0.5">PDF</span>
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-foreground truncate">{resumeFileName}</p>
                                <p className="text-xs text-text-muted mt-0.5 truncate">
                                    {data.resumeUrl.startsWith("http") ? "Hosted on Cloudinary CDN" : "Static path asset"}
                                </p>
                            </div>
                        </div>
                    )}
                />

                <ProfileAssetCard
                    title="Avatar"
                    description="Photo displayed in the hero frame and navigation."
                    value={data.avatarUrl}
                    onChange={(url) => handleChange("avatarUrl", url)}
                    accept="image"
                    fileAcceptAttr="image/*"
                    uploadSubfolder="avatar"
                    pickerFolder="about"
                    pickerTitle="Choose Avatar Photo from Media Library"
                    pickerSuccessMessage="Avatar selected from Media Library!"
                    uploadSuccessTitle="Avatar updated"
                    uploadSuccessDescription="Photo uploaded to Cloudinary successfully."
                    uploadErrorTitle="Avatar upload failed"
                    uploadingLabel="Uploading photo to Cloudinary CDN..."
                    confirmTitle="Remove Avatar?"
                    confirmDescription="This will remove the avatar photo from your profile. Save changes to publish."
                    removeTitle="Remove avatar"
                    emptyTitle="Drop your avatar photo here or choose an option"
                    emptyDescription="JPG, PNG, or WEBP (square 1:1 recommended)"
                    emptyIcon={<User size={20} />}
                    renderPopulatedSummary={() => (
                        <div className="flex items-center gap-4">
                            <div
                                onClick={() => setIsAvatarPreviewOpen(true)}
                                className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-accent/40 bg-surface shadow-xs flex-shrink-0 group cursor-pointer"
                                title="Click to preview avatar"
                            >
                                <Image
                                    src={data.avatarUrl}
                                    alt={data.name}
                                    fill
                                    sizes="64px"
                                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                                    unoptimized
                                />
                                <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-white">
                                    <Eye size={18} className="drop-shadow-sm" />
                                </div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-foreground truncate">{data.preferredName || data.name}</p>
                                <p className="text-xs text-text-muted mt-0.5 truncate">
                                    {data.avatarUrl.startsWith("http") ? "Hosted on Cloudinary CDN" : "Static path asset"}
                                </p>
                            </div>
                        </div>
                    )}
                />
            </div>

            <Dialog open={isAvatarPreviewOpen} onOpenChange={setIsAvatarPreviewOpen}>
                <DialogContent className="sm:max-w-md p-6" aria-describedby={undefined}>
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold">Avatar Preview</DialogTitle>
                    </DialogHeader>

                    {data.avatarUrl && (
                        <div className="relative w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-border-custom bg-background my-2">
                            <Image src={data.avatarUrl} alt={data.name} fill sizes="(max-width: 640px) 100vw, 280px" className="object-cover" unoptimized />
                        </div>
                    )}

                    <DialogFooter className="sm:justify-between items-center gap-2 pt-2 border-t border-border-custom">
                        {data.avatarUrl ? (
                            <a
                                href={data.avatarUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline font-medium"
                            >
                                <ExternalLink size={13} /> Open full resolution
                            </a>
                        ) : (
                            <span />
                        )}
                        <button
                            type="button"
                            onClick={() => setIsAvatarPreviewOpen(false)}
                            className="px-3.5 py-1.5 rounded-md border border-border-custom hover:bg-surface text-text-muted hover:text-foreground text-xs font-medium transition-colors cursor-pointer"
                        >
                            Close
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </CMSPageLayout>
    );
}
