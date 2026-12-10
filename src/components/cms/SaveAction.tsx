"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import Button from "@/components/cms/ui/Button";

interface SaveActionProps {
  /** Page name, used in the confirmation and toast text. */
  title: string;
  label?: string;
  onSave: () => void | Promise<void>;
  showToast?: boolean;
}

/** "Save changes" button with a confirmation step and success/error feedback. */
export default function SaveAction({
  title,
  label = "Save changes",
  onSave,
  showToast = true,
}: SaveActionProps) {
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const save = async () => {
    setPending(true);
    try {
      await onSave();
      if (showToast) {
        setSaved(true);
        toast.success("Changes saved", { description: `${title} is now live.` });
        setTimeout(() => setSaved(false), 2400);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not save your changes.";
      toast.error("Save failed", { description: message });
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        variant="primary"
        loading={pending}
        icon={saved ? <Check size={14} /> : <Save size={14} />}
        onClick={() => setConfirming(true)}
      >
        {pending ? "Saving…" : saved ? "Saved" : label}
      </Button>
      <ConfirmDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={`Save changes to ${title}?`}
        description="This updates the live site right away."
        confirmLabel="Save and publish"
        cancelLabel="Cancel"
        destructive={false}
        icon={<Save size={18} />}
        onConfirm={save}
      />
    </>
  );
}
