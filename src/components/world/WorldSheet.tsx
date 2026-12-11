import { X } from "lucide-react";
import WorldPanelContent from "./panels/WorldPanelContent";
import { KICKERS, LABELS } from "./world-meta";
import type { WorldData, WorldId } from "./types";

interface WorldSheetProps {
  id: WorldId;
  data: WorldData;
  onClose: () => void;
}

/** The content panel: a side sheet on desktop, a bottom sheet on phones. */
export default function WorldSheet({ id, data, onClose }: WorldSheetProps) {
  return (
    <section
      aria-live="polite"
      className="glass-solid rounded-3xl absolute overflow-y-auto p-6 max-sm:inset-x-4 max-sm:bottom-3 max-sm:max-h-[54%] sm:top-[120px] sm:bottom-4 sm:w-[390px]"
      style={{ right: "max(16px, env(safe-area-inset-right, 0px))" }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close panel"
        className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full border border-border-custom text-text-muted hover:text-foreground hover:border-accent flex items-center justify-center cursor-pointer"
      >
        <X size={16} />
      </button>
      <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-accent mb-2">
        {KICKERS[id]}
      </p>
      <h2 className="text-2xl font-bold tracking-tight mb-4 pr-10 text-balance">{LABELS[id]}</h2>
      <WorldPanelContent key={id} id={id} data={data} />
    </section>
  );
}
