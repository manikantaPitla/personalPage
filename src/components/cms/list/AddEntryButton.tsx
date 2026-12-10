import { Plus } from "lucide-react";
import Button from "@/components/cms/ui/Button";

interface AddEntryButtonProps {
  label: string;
  onClick: () => void;
}

export default function AddEntryButton({ label, onClick }: AddEntryButtonProps) {
  return (
    <Button icon={<Plus size={14} />} onClick={onClick}>
      {label}
    </Button>
  );
}
