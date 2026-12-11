import type { RefObject } from "react";
import { LABELS } from "./world-meta";
import type { WorldId } from "./types";

interface WorldLabelsProps {
  ids: WorldId[];
  active: WorldId | null;
  labelRefs: RefObject<Partial<Record<WorldId, HTMLButtonElement | null>>>;
  onSelect: (id: WorldId) => void;
}

/** Floating buttons that the scene moves over each building every frame. */
export default function WorldLabels({ ids, active, labelRefs, onSelect }: WorldLabelsProps) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {ids.map((id) => (
        <button
          key={id}
          ref={(el) => {
            labelRefs.current[id] = el;
          }}
          type="button"
          onClick={() => onSelect(id)}
          data-active={active === id}
          className="pointer-events-auto absolute left-0 top-0 pill px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap will-change-transform hover:bg-accent hover:text-text-inverse data-[active=true]:bg-foreground data-[active=true]:text-background transition-colors"
          style={{ visibility: "hidden" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
          {LABELS[id]}
        </button>
      ))}
    </div>
  );
}
