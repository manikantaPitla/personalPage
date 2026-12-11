import * as THREE from "three";
import { WARM, WARM_EMISSIVE, addGlow, ball, pole, rbox } from "../helpers";
import type { BuildingContext } from "./types";

/** Projects: a desk with a laptop, a monitor, a lamp and a chair. */
export function buildWorkshop({ accent, glowTexture }: BuildingContext): THREE.Group {
  const shop = new THREE.Group();
  rbox(shop, 2.7, 0.14, 1.35, 0.07, 0xc89a68, 0, 0.9, 0);
  [
    [-1.2, -0.55],
    [1.2, -0.55],
    [-1.2, 0.55],
    [1.2, 0.55],
  ].forEach(([x, z]) => pole(shop, 0.055, 0.9, 0x8a6a48, x, 0.45, z));

  // Laptop
  rbox(shop, 0.85, 0.05, 0.58, 0.025, 0xc9cfdb, -0.55, 0.99, 0.2, { m: 0.6, r: 0.35 });
  const lid = rbox(shop, 0.85, 0.55, 0.04, 0.02, 0x2a3146, -0.55, 1.28, -0.08, {
    m: 0.3,
    r: 0.4,
  });
  lid.rotation.x = -0.2;
  const screen = rbox(shop, 0.74, 0.44, 0.02, 0.015, accent, -0.55, 1.29, -0.05, {
    e: accent,
    ei: 0.9,
  });
  screen.rotation.x = -0.2;

  // Monitor
  pole(shop, 0.04, 0.3, 0x3a4258, 0.65, 1.05, -0.3);
  rbox(shop, 1.15, 0.74, 0.07, 0.05, 0x20263a, 0.7, 1.62, -0.35);
  rbox(shop, 1.05, 0.64, 0.02, 0.03, accent, 0.7, 1.62, -0.31, { e: accent, ei: 0.95 });
  [
    [0.5, 0.16],
    [0.72, -0.02],
    [0.58, -0.2],
  ].forEach(([w, dy], i) => {
    rbox(shop, w, 0.05, 0.02, 0.02, 0xeaf0ff, 0.62 + i * 0.03, 1.72 + dy * 0.7, -0.295, {
      e: 0xeaf0ff,
      ei: 0.8,
    });
  });

  // Lamp
  pole(shop, 0.025, 0.6, 0x3a4258, -1.1, 1.27, -0.4);
  ball(shop, 0.12, WARM, -1.1, 1.62, -0.4, { e: WARM_EMISSIVE, ei: 1.4 });
  addGlow(glowTexture, shop, 0xffb85a, 0.9, -1.1, 1.62, -0.4, 0.8);

  // Chair
  rbox(shop, 0.62, 0.12, 0.62, 0.06, 0x5a6aa0, -0.1, 0.58, 1.25);
  rbox(shop, 0.62, 0.7, 0.1, 0.05, 0x5a6aa0, -0.1, 0.98, 1.55);
  pole(shop, 0.05, 0.5, 0x3a4258, -0.1, 0.28, 1.25);
  return shop;
}
