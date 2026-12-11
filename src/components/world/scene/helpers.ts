import * as THREE from "three";
import type { MatOpts, Random } from "./types";

export const WARM = 0xffd9a0;
export const WARM_EMISSIVE = 0xffb85a;

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** Shortest signed angle from `a` to `b`. */
export function angDiff(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createRandom(seed: number): Random {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Box with smooth, rounded edges. */
export function roundedBox(
  w: number,
  h: number,
  d: number,
  radius: number,
  seg = 12
): THREE.BufferGeometry {
  const r = Math.min(radius, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const hx = w / 2 - r;
  const hy = h / 2 - r;
  const hz = d / 2 - r;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    q.copy(v).sub(c);
    if (q.lengthSq() > 1e-9) {
      q.normalize();
      nor.setXYZ(i, q.x, q.y, q.z);
      v.copy(c).addScaledVector(q, r);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return g;
}

export function makeMaterial(color: THREE.Color | number, o: MatOpts = {}): THREE.Material {
  const params = {
    color,
    roughness: o.r !== undefined ? o.r : o.gloss ? 0.4 : 0.55,
    metalness: o.m ?? 0,
    emissive: o.e ?? 0x000000,
    emissiveIntensity: o.ei ?? 0,
  };
  if (o.gloss) {
    return new THREE.MeshPhysicalMaterial({ ...params, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  }
  return new THREE.MeshStandardMaterial(params);
}

export function put(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  noShadow = false
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = !noShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export const rbox = (
  p: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  r: number,
  c: THREE.Color | number,
  x: number,
  y: number,
  z: number,
  o?: MatOpts
): THREE.Mesh => put(p, roundedBox(w, h, d, r), makeMaterial(c, o), x, y, z);

export const ball = (
  p: THREE.Object3D,
  r: number,
  c: THREE.Color | number,
  x: number,
  y: number,
  z: number,
  o?: MatOpts
): THREE.Mesh => put(p, new THREE.SphereGeometry(r, 32, 24), makeMaterial(c, o), x, y, z);

export const pole = (
  p: THREE.Object3D,
  r: number,
  h: number,
  c: THREE.Color | number,
  x: number,
  y: number,
  z: number,
  o?: MatOpts
): THREE.Mesh => put(p, new THREE.CylinderGeometry(r, r, h, 32), makeMaterial(c, o), x, y, z);

/** Soft round gradient, used for glows and fireflies. */
export function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

export function addGlow(
  texture: THREE.Texture,
  parent: THREE.Object3D,
  color: THREE.Color | number,
  size: number,
  x: number,
  y: number,
  z: number,
  opacity = 0.8
): THREE.Sprite {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sprite.scale.set(size, size, 1);
  sprite.position.set(x, y, z);
  parent.add(sprite);
  return sprite;
}
