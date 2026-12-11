import * as THREE from "three";
import { addGlow, ball, makeMaterial, put, rbox } from "../helpers";
import type { BuildingContext } from "./types";

export interface Tower {
  group: THREE.Group;
  orb: THREE.Mesh;
  orbGlow: THREE.Sprite;
  ring: THREE.Mesh;
}

export const TOWER_ORB_HEIGHT = 4.5;

/** Skills: a stack of coloured blocks with a glowing orb and ring on top. */
export function buildTower({ accent, glowTexture }: BuildingContext): Tower {
  const tower = new THREE.Group();
  [0x4f7dff, 0x2fc5a5, 0xffc857, 0xff7a59, 0x9b7bff].forEach((color, i) => {
    const size = 1.75 - i * 0.24;
    const block = rbox(tower, size, 0.7, size, 0.24, color, 0, 0.35 + i * 0.74, 0, {
      gloss: true,
      r: 0.35,
    });
    block.rotation.y = i * 0.4;
  });
  const orb = ball(tower, 0.3, accent, 0, TOWER_ORB_HEIGHT, 0, { e: accent, ei: 1.3 });
  const orbGlow = addGlow(glowTexture, tower, accent, 1.6, 0, TOWER_ORB_HEIGHT, 0, 0.85);
  const ring = put(
    tower,
    new THREE.TorusGeometry(0.7, 0.035, 16, 80),
    makeMaterial(0xffffff, { e: 0xcfe0ff, ei: 0.6 }),
    0,
    TOWER_ORB_HEIGHT,
    0,
    true
  );
  ring.rotation.x = Math.PI / 2.4;
  return { group: tower, orb, orbGlow, ring };
}
