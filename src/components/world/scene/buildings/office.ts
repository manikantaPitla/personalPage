import * as THREE from "three";
import { WARM, WARM_EMISSIVE, addGlow, ball, pole, rbox } from "../helpers";
import type { BuildingContext } from "./types";

export interface Office {
  group: THREE.Group;
  /** The pulsing beacon on the roof antenna. */
  beacon: THREE.Mesh;
}

/** Experience: a glass-front office tower with lit windows. */
export function buildOffice({ accent, glowTexture }: BuildingContext): Office {
  const office = new THREE.Group();
  rbox(office, 2.1, 3.3, 2.1, 0.24, 0x8ea7ec, 0, 1.65, 0, { gloss: true, r: 0.35 });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      const lit = (r * 2 + c) % 5 !== 3;
      rbox(
        office,
        0.44,
        0.46,
        0.1,
        0.14,
        lit ? WARM : 0x5c6fa8,
        -0.5 + c,
        0.75 + r * 0.68,
        1.05,
        lit ? { e: WARM_EMISSIVE, ei: 1.1 } : {}
      );
    }
  }
  rbox(office, 2.35, 0.28, 2.35, 0.14, 0x5f78c8, 0, 3.42, 0);
  rbox(office, 0.62, 0.86, 0.12, 0.12, 0x45548a, 0, 0.43, 1.05);
  pole(office, 0.04, 0.9, 0xcfd6ee, 0.65, 4.05, -0.45);
  const beacon = ball(office, 0.1, accent, 0.65, 4.55, -0.45, { e: accent, ei: 1.4 });
  addGlow(glowTexture, office, accent, 0.9, 0.65, 4.55, -0.45, 0.9);
  return { group: office, beacon };
}
