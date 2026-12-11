import type * as THREE from "three";

/** What every building builder needs. */
export interface BuildingContext {
  accent: THREE.Color;
  glowTexture: THREE.Texture;
}
