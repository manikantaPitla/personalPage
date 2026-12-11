import * as THREE from "three";
import { ball, makeMaterial, pole, put } from "./helpers";
import type { Hotspot, Random } from "./types";

/** Round stones leading from the centre to each building. */
export function buildPaths(island: THREE.Group, hotspots: Hotspot[]): void {
  hotspots.forEach((h) => {
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      put(
        island,
        new THREE.CylinderGeometry(0.27, 0.29, 0.06, 28),
        makeMaterial(0xeee6d6, { r: 0.9 }),
        h.fx * t + Math.sin(i * 5 + h.x) * 0.07,
        0.03,
        h.fz * t,
        true
      );
    }
  });
  put(
    island,
    new THREE.CylinderGeometry(0.95, 0.95, 0.07, 40),
    makeMaterial(0xeee6d6, { r: 0.9 }),
    0,
    0.035,
    0,
    true
  );
}

/** Trees, bushes and flowers. They keep clear of the buildings. */
export function buildNature(island: THREE.Group, hotspots: Hotspot[], rnd: Random): void {
  const nearBuilding = (x: number, z: number, dist: number): boolean =>
    hotspots.some((h) => Math.hypot(h.x - x, h.z - z) < dist);

  let placed = 0;
  for (let tries = 0; tries < 300 && placed < 12; tries++) {
    const a = rnd() * Math.PI * 2;
    const rad = 4.9 + rnd() * 1.5;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    if (nearBuilding(x, z, 2.7)) continue;
    placed++;
    const tree = new THREE.Group();
    const s = 0.8 + rnd() * 0.55;
    put(tree, new THREE.CylinderGeometry(0.09, 0.14, 0.9, 16), makeMaterial(0x8a6a48), 0, 0.45, 0);
    const leaf = [0x4fb078, 0x5cc486, 0x3fa06c][placed % 3];
    ball(tree, 0.62, leaf, 0, 1.25, 0);
    ball(tree, 0.45, leaf, 0.3, 1.7, 0.1);
    ball(tree, 0.4, leaf, -0.25, 1.65, -0.12);
    tree.scale.setScalar(s);
    tree.position.set(x, 0, z);
    island.add(tree);
  }

  for (let i = 0; i < 7; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2.4 + rnd() * 4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const size = 0.3 + rnd() * 0.15;
    if (nearBuilding(x, z, 2.2) || Math.hypot(x, z) < 1.4) continue;
    const bush = ball(island, size, 0x58b97c, x, 0.18, z);
    bush.scale.y = 0.7;
  }

  for (let i = 0; i < 18; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.6 + rnd() * 4.9;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (nearBuilding(x, z, 1.8)) continue;
    pole(island, 0.012, 0.22, 0x4fb078, x, 0.11, z);
    const bloom = ball(island, 0.065, [0xffd166, 0xff8fa3, 0xffffff, 0xb9a2ff][i % 4], x, 0.25, z);
    bloom.castShadow = false;
  }
}
