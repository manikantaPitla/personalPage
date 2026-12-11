import * as THREE from "three";
import { makeMaterial, put } from "./helpers";

export interface Pebble {
  mesh: THREE.Mesh;
  y: number;
  phase: number;
}

const toVectors = (points: number[][]): THREE.Vector2[] =>
  points.map(([x, y]) => new THREE.Vector2(x, y));

const GRASS_PROFILE = toVectors([
  [0, 0],
  [6.5, 0],
  [6.9, -0.08],
  [7.05, -0.28],
  [7.0, -0.48],
]);

const ROCK_PROFILE = toVectors([
  [7.0, -0.48],
  [6.7, -0.95],
  [5.9, -1.8],
  [4.7, -3],
  [3.4, -4.3],
  [2.1, -5.4],
  [1, -6.2],
  [0, -6.6],
]);

/** Grass top, rocky underside, a stone lip, grass patches and floating pebbles. */
export function buildIsland(island: THREE.Group): Pebble[] {
  put(
    island,
    new THREE.LatheGeometry(GRASS_PROFILE, 72),
    makeMaterial(0x86cf86, { r: 0.8 }),
    0,
    0,
    0,
    true
  );
  put(
    island,
    new THREE.LatheGeometry(ROCK_PROFILE, 72),
    makeMaterial(0x8a7da6, { r: 0.85 }),
    0,
    0,
    0,
    true
  );
  const lip = put(
    island,
    new THREE.TorusGeometry(7.0, 0.11, 16, 96),
    makeMaterial(0xa28a6c, { r: 0.9 }),
    0,
    -0.42,
    0,
    true
  );
  lip.rotation.x = Math.PI / 2;

  [
    [-4.5, 3.6, 0.9],
    [4.9, -0.4, 1.1],
    [-0.8, -5.2, 0.8],
    [1.5, 5.2, 0.7],
  ].forEach(([x, z, r]) => {
    const patch = put(
      island,
      new THREE.CircleGeometry(r, 40),
      makeMaterial(0x6fbf78, { r: 0.9 }),
      x,
      0.012,
      z,
      true
    );
    patch.rotation.x = -Math.PI / 2;
  });

  const pebbles: Pebble[] = [];
  [
    [-6.6, -3.2, 1.1, 0.4],
    [6.9, 1.8, -1.4, 0.3],
    [-4.4, -6.4, 0.2, 0.28],
    [3.8, -7.2, -3.4, 0.22],
    [-7.8, 1.2, -2.8, 0.18],
  ].forEach(([x, y, z, r], i) => {
    const mesh = put(
      island,
      new THREE.IcosahedronGeometry(r, 3),
      makeMaterial(0x9a8cb8, { r: 0.8 }),
      x,
      y,
      z
    );
    pebbles.push({ mesh, y, phase: i * 1.3 });
  });
  return pebbles;
}
