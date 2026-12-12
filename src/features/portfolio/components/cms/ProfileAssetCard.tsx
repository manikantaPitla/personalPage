"use client";

import { useRef, useState, type ReactNode } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import CMSCard from "@/components/cms/CMSCard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import AssetUploadMenu from "@/features/media/components/AssetUploadMenu";
import MediaPickerModal from "@/features/media/components/MediaPickerModal";
import { useCloudinaryUpload } from "@/features/media/hooks/useCloudinaryUpload";

interface ProfileAssetCardProps {
    title: string;
    description: string;
    value: string;
    onChange: (url: string) => void;
    accept: "pdf" | "image";
    fileAcceptAttr: string;
    uploadSubfolder: string;
    pickerFolder: string;
    pickerTitle: string;
    pickerSuccessMessage: string;
    uploadSuccessTitle: string;
    uploadSuccessDescription: string;
    uploadErrorTitle: string;
    uploadingLabel: string;
    confirmTitle: string;
    confirmDescription: string;
    removeTitle: string;
    emptyTitle: string;
    emptyDescription: ReactNode;
    emptyIcon: ReactNode;
    headerAction?: ReactNode;
    renderPopulatedSummary: () => ReactNode;
}

export default function ProfileAssetCard({
    title,
    description,
    value,
    onChange,
    accept,
    fileAcceptAttr,
    uploadSubfolder,
    pickerFolder,
    pickerTitle,
    pickerSuccessMessage,
    uploadSuccessTitle,
    uploadSuccessDescription,
    uploadErrorTitle,
    uploadingLabel,
    confirmTitle,
    confirmDescription,
    removeTitle,
    emptyTitle,
    emptyDescription,
    emptyIcon,
    headerAction,
    renderPopulatedSummary,
}: ProfileAssetCardProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { isUploading, uploadFile } = useCloudinaryUpload({
        accept,
        subfolder: uploadSubfolder,
        successTitle: uploadSuccessTitle,
        successDescription: uploadSuccessDescription,
        errorTitle: uploadErrorTitle,
        onSuccess: onChange,
    });

    return (
        <>
            <CMSCard title={title} description={description} action={headerAction}>
                <input
                    type="file"
                    ref={fileInputRef}
                    accept={fileAcceptAttr}
                    className="hidden"
                    onChange={(e) => {
                        if (e.target.files?.[0]) {
                            uploadFile(e.target.files[0]);
                        }
                    }}
                />

                <div className="space-y-4">
                    {value ? (
                        <div className="p-4 bg-surface border border-border-custom/80 rounded-xl space-y-4">
                            {renderPopulatedSummary()}

                            <div className="flex items-center gap-2 pt-3 border-t border-border-custom">
                                <AssetUploadMenu
                                    label="Replace"
                                    isUploading={isUploading}
                                    onUploadFromComputer={() => fileInputRef.current?.click()}
                                    onChooseFromLibrary={() => setIsPickerOpen(true)}
                                />

                                <ConfirmDialog
                                    title={confirmTitle}
                                    description={confirmDescription}
                                    confirmLabel="Remove"
                                    onConfirm={() => onChange("")}
                                    trigger={
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border-custom hover:border-red-500/50 hover:text-red-500 text-text-muted text-xs transition-colors cursor-pointer ml-auto"
                                            title={removeTitle}
                                        >
                                            <X size={13} /> Remove
                                        </button>
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <div
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                if (e.dataTransfer.files?.[0]) {
                                    uploadFile(e.dataTransfer.files[0]);
                                }
                            }}
                            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2.5 ${
                                isDragging ? "border-accent bg-accent/5 scale-[1.01]" : "border-border-custom bg-surface hover:border-accent/40"
                            }`}
                        >
                            {isUploading ? (
                                <div className="flex flex-col items-center gap-2 py-3">
                                    <Loader2 size={24} className="animate-spin text-accent" />
                                    <p className="text-xs text-text-muted font-medium">{uploadingLabel}</p>
                                </div>
                            ) : (
                                <>
                                    <div className="w-11 h-11 rounded-full bg-accent-soft text-accent flex items-center justify-center">{emptyIcon}</div>
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
                                        <p className="text-xs text-text-muted mt-0.5">{emptyDescription}</p>
                                    </div>

                                    <div className="mt-1">
                                        <AssetUploadMenu
                                            variant="accent"
                                            align="center"
                                            onUploadFromComputer={() => fileInputRef.current?.click()}
                                            onChooseFromLibrary={() => setIsPickerOpen(true)}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </CMSCard>

            <MediaPickerModal
                isOpen={isPickerOpen}
                onClose={() => setIsPickerOpen(false)}
                onSelect={(url) => {
                    onChange(url);
                    toast.success(pickerSuccessMessage);
                }}
                accept={accept}
                defaultFolder={pickerFolder}
                title={pickerTitle}
            />
        </>
    );
}
