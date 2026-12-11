"use client";

import { useEffect, useRef, useState } from "react";
import { createWorld, type WorldHandle } from "./scene";
import type { WorldId } from "./types";

export type SceneStatus = "loading" | "ready" | "failed";

interface UseWorldSceneOptions {
  /** Turn this off to tear the 3D scene down (the list view does this). */
  enabled: boolean;
  buildings: WorldId[];
  dark: boolean;
  active: WorldId | null;
  onSelect: (id: WorldId) => void;
}

function readAccent(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  return value || "#f97316";
}

/** Starts the three.js scene, keeps it in step with the page and cleans it up. */
export function useWorldScene({
  enabled,
  buildings,
  dark,
  active,
  onSelect,
}: UseWorldSceneOptions) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Partial<Record<WorldId, HTMLButtonElement | null>>>({});
  const worldRef = useRef<WorldHandle | null>(null);
  const darkRef = useRef(dark);
  const [status, setStatus] = useState<SceneStatus>("loading");
  const [characterProgress, setCharacterProgress] = useState<number | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!enabled || !host) return;
    setStatus("loading");
    try {
      worldRef.current = createWorld({
        container: host,
        labels: labelRefs.current,
        enabled: buildings,
        accent: readAccent(),
        dark: darkRef.current,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onSelect,
        onCharacterProgress: setCharacterProgress,
      });
      setStatus("ready");
    } catch (error) {
      console.error("3D world could not start", error);
      setStatus("failed");
    }
    return () => {
      worldRef.current?.dispose();
      worldRef.current = null;
      setCharacterProgress(null);
    };
  }, [enabled, buildings, onSelect]);

  useEffect(() => {
    darkRef.current = dark;
    worldRef.current?.setDark(dark);
  }, [dark]);

  useEffect(() => {
    worldRef.current?.setPanelOpen(active !== null);
    worldRef.current?.focus(active);
  }, [active, status]);

  return { hostRef, labelRefs, status, characterProgress };
}
