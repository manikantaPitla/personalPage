"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTheme } from "@/components/ui/ThemeProvider";
import { trackEvent } from "@/lib/analytics";
import CharacterProgress from "./CharacterProgress";
import LoadingScreen from "./LoadingScreen";
import { useWorldScene } from "./useWorldScene";
import WorldLabels from "./WorldLabels";
import WorldListView from "./WorldListView";
import WorldSheet from "./WorldSheet";
import WorldTopBar, { type WorldView } from "./WorldTopBar";
import { getEnabledIds, LABELS } from "./world-meta";
import type { WorldData, WorldId } from "./types";

const NO_3D_NOTICE =
  "Your browser could not start 3D graphics, so here is the same content as a list.";

export default function World({ data }: { data: WorldData }) {
  const { theme } = useTheme();
  const [active, setActive] = useState<WorldId | null>(null);
  const [view, setView] = useState<WorldView>("3d");
  const ids = useMemo(() => getEnabledIds(data), [data]);

  const select = useCallback((id: WorldId | null) => {
    setActive(id);
    if (id) trackEvent({ name: "nav_link_click", params: { section: `3D World: ${LABELS[id]}` } });
  }, []);

  const { hostRef, labelRefs, status, characterProgress } = useWorldScene({
    enabled: view === "3d",
    buildings: ids,
    dark: theme === "dark",
    active,
    onSelect: select,
  });

  const failed = status === "failed";
  useEffect(() => {
    if (failed) setView("list");
  }, [failed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const changeView = (next: WorldView): void => {
    setActive(null);
    setView(next);
  };

  return (
    <div className="fixed inset-0 overflow-hidden text-foreground">
      {view === "3d" ? (
        <>
          <div ref={hostRef} className="absolute inset-0" />
          <WorldLabels ids={ids} active={active} labelRefs={labelRefs} onSelect={select} />
          {status === "loading" && <LoadingScreen />}
          {characterProgress !== null && <CharacterProgress progress={characterProgress} />}
          {active === null && status === "ready" && (
            <p
              className="absolute bottom-4 text-xs text-text-muted pointer-events-none"
              style={{ left: "max(16px, env(safe-area-inset-left, 0px))" }}
            >
              Drag to look around · pinch or scroll to zoom · tap a building
            </p>
          )}
          {active && <WorldSheet id={active} data={data} onClose={() => select(null)} />}
        </>
      ) : (
        <WorldListView ids={ids} data={data} notice={failed ? NO_3D_NOTICE : undefined} />
      )}

      <WorldTopBar
        title={`${data.preferredName}'s World`}
        ids={ids}
        active={active}
        view={view}
        canUse3D={!failed}
        onSelect={select}
        onViewChange={changeView}
      />
    </div>
  );
}
