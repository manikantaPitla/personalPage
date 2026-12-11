import type * as THREE from "three";
import type { WorldId } from "../types";

export interface WorldOptions {
  /** Element the canvas is added to. It must have a size. */
  container: HTMLElement;
  /** Floating label buttons, positioned over each building every frame. */
  labels: Partial<Record<WorldId, HTMLElement | null>>;
  /** Which buildings to build. */
  enabled: WorldId[];
  /** Primary colour (any CSS colour). Tints the glowing parts of the scene. */
  accent: string;
  dark: boolean;
  reducedMotion: boolean;
  onSelect: (id: WorldId) => void;
  /** 0 to 1 while the character model downloads, `null` when idle or finished. */
  onCharacterProgress?: (progress: number | null) => void;
}

export interface WorldHandle {
  focus: (id: WorldId | null) => void;
  setDark: (dark: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  dispose: () => void;
}

/** A clickable building and where the character stands in front of it. */
export interface Hotspot {
  id: WorldId;
  group: THREE.Group;
  x: number;
  z: number;
  /** Where the character stops. */
  fx: number;
  fz: number;
  labelY: number;
  /** Camera azimuth that faces the building. */
  az: number;
}

export interface MatOpts {
  r?: number;
  m?: number;
  e?: THREE.Color | number;
  ei?: number;
  gloss?: boolean;
}

/** A seeded random number generator, so the island layout is the same every visit. */
export type Random = () => number;
