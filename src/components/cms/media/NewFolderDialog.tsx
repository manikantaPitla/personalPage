"use client";

import { useState } from "react";
import FormField from "@/components/cms/FormField";
import { sanitizeFolderName } from "@/components/cms/media/asset-utils";
import Button from "@/components/cms/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";

interface NewFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string) => Promise<boolean>;
}

export default function NewFolderDialog({ open, onOpenChange, onCreate }: NewFolderDialogProps) {
  const [name, setName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsCreating(true);
    const created = await onCreate(name);
    setIsCreating(false);
    if (created) {
      setName("");
      onOpenChange(false);
    }
  };

  const preview = sanitizeFolderName(name);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">New folder</DialogTitle>
          <DialogDescription className="text-xs text-text-muted">
            Folders keep related files together in Cloudinary.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Folder name"
            value={name}
            placeholder="e.g. certificates"
            hint={
              preview
                ? `Will be created as "${preview}"`
                : "Letters, numbers, hyphens and underscores."
            }
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={isCreating} disabled={!preview}>
              Create folder
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
