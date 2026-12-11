import WorldPanelContent from "./panels/WorldPanelContent";
import { KICKERS, LABELS } from "./world-meta";
import type { WorldData, WorldId } from "./types";

interface WorldListViewProps {
  ids: WorldId[];
  data: WorldData;
  /** Explains why the list is showing when 3D could not start. */
  notice?: string;
}

/**
 * The same content as the island, as a plain page. It works without WebGL,
 * with a screen reader, and on devices that are better left without 3D.
 */
export default function WorldListView({ ids, data, notice }: WorldListViewProps) {
  return (
    <div className="absolute inset-0 overflow-y-auto pt-24 pb-12 px-4">
      <div className="mx-auto flex max-w-2xl flex-col gap-10">
        {notice ? <p className="text-sm text-text-muted">{notice}</p> : null}
        {ids.map((id) => (
          <section
            key={id}
            aria-labelledby={`world-list-${id}`}
            className="glass-solid rounded-3xl p-6"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-accent mb-2">
              {KICKERS[id]}
            </p>
            <h2 id={`world-list-${id}`} className="text-2xl font-bold tracking-tight mb-4">
              {LABELS[id]}
            </h2>
            <WorldPanelContent id={id} data={data} />
          </section>
        ))}
      </div>
    </div>
  );
}
