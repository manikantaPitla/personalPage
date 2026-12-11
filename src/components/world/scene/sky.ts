import * as THREE from "three";
import type { Random } from "./types";

export interface Clouds {
  update: (dt: number) => void;
  dispose: () => void;
}

export function createClouds(scene: THREE.Scene, rnd: Random): Clouds {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.85,
    emissive: 0xcfdcff,
    emissiveIntensity: 0.25,
  });
  const drifting: { pivot: THREE.Group; speed: number }[] = [];

  for (let k = 0; k < 6; k++) {
    const pivot = new THREE.Group();
    const cloud = new THREE.Group();
    [
      [0, 0, 0, 0.95],
      [0.95, -0.12, 0.25, 0.72],
      [-0.85, -0.18, -0.1, 0.65],
      [0.2, 0.2, -0.35, 0.6],
    ].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), material);
      puff.position.set(x, y, z);
      cloud.add(puff);
    });
    cloud.position.set(10 + rnd() * 4, 5 + rnd() * 4.5, 0);
    cloud.scale.setScalar(0.8 + rnd() * 0.7);
    pivot.rotation.y = rnd() * 6.28;
    pivot.add(cloud);
    scene.add(pivot);
    drifting.push({ pivot, speed: 0.015 + rnd() * 0.025 });
  }

  return {
    update(dt) {
      drifting.forEach((c) => {
        c.pivot.rotation.y += dt * c.speed;
      });
    },
    dispose() {
      material.dispose();
    },
  };
}

export interface Fireflies {
  update: (t: number, dt: number) => void;
  dispose: () => void;
}

export function createFireflies(
  scene: THREE.Scene,
  glowTexture: THREE.Texture,
  smallScreen: boolean,
  rnd: Random
): Fireflies {
  const count = smallScreen ? 50 : 90;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2 + rnd() * 8;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = -1 + rnd() * 8;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    map: glowTexture,
    color: 0xffe0a0,
    size: 0.45,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  return {
    update(t, dt) {
      points.rotation.y += dt * 0.04;
      points.position.y = Math.sin(t * 0.5) * 0.3;
      material.opacity = 0.6 + Math.sin(t * 1.7) * 0.2;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
