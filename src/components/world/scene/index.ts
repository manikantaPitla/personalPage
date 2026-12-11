import * as THREE from "three";
import { WORLD_CHARACTER } from "@/config/world";
import { buildBuildings, TOWER_ORB_HEIGHT } from "./buildings";
import { createCameraRig } from "./camera-rig";
import { createCharacter } from "./character";
import { angDiff, createGlowTexture, createRandom } from "./helpers";
import { buildIsland } from "./island";
import { createLights } from "./lights";
import { buildNature, buildPaths } from "./nature";
import { createClouds, createFireflies } from "./sky";
import type { WorldHandle, WorldOptions } from "./types";

export type { WorldHandle, WorldOptions } from "./types";

const FOV = 36;
/** Where the character waits when no building is selected. */
const HOME = { x: 0, z: 0.9 };

export function createWorld(opts: WorldOptions): WorldHandle {
  const { container, labels, enabled, onSelect, onCharacterProgress } = opts;
  const reduced = opts.reducedMotion;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 600;
  const accent = new THREE.Color(opts.accent);

  // ── Renderer, scene, camera ──
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab";
  container.insertBefore(canvas, container.firstChild);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 140);
  const lights = createLights(scene, renderer, smallScreen);
  const glowTexture = createGlowTexture();

  // ── World ──
  const island = new THREE.Group();
  scene.add(island);
  const pebbles = buildIsland(island);
  const { hotspots, motion } = buildBuildings({
    island,
    enabled,
    accent,
    glowTexture,
    warmLights: lights.warmLights,
  });
  buildPaths(island, hotspots);
  const rnd = createRandom(11);
  buildNature(island, hotspots, rnd);
  const clouds = createClouds(scene, rnd);
  const fireflies = createFireflies(scene, glowTexture, smallScreen, rnd);
  lights.applyTheme(opts.dark);

  // ── Character ──
  const character = createCharacter({
    accent,
    reducedMotion: reduced,
    config: WORLD_CHARACTER,
    onProgress: onCharacterProgress,
  });
  character.group.position.set(HOME.x, 0, HOME.z);
  island.add(character.group);
  const goal = { ...HOME };

  // ── Camera ──
  const rig = createCameraRig({
    container,
    canvas,
    renderer,
    camera,
    fov: FOV,
    reducedMotion: reduced,
    pickables: hotspots.map((s) => s.group),
    onPick: onSelect,
  });

  // ── Loop ──
  let focused = false;
  let wasMoving = false;
  let last = performance.now();
  let t = 0;
  let raf = 0;
  const labelPoint = new THREE.Vector3();

  const animateScenery = (dt: number): void => {
    island.position.y = Math.sin(t * 0.8) * 0.2;
    const { orb, orbGlow, ring, beacon, flag } = motion;
    if (orb && orbGlow && ring) {
      orb.position.y = TOWER_ORB_HEIGHT + Math.sin(t * 2) * 0.1;
      orbGlow.position.y = orb.position.y;
      ring.position.y = orb.position.y;
      ring.rotation.z += dt * 1.2;
    }
    if (beacon) {
      (beacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
        1.1 + Math.sin(t * 3) * 0.5;
    }
    if (flag) flag.rotation.z = Math.sin(t * 3) * 0.12;
    pebbles.forEach((p) => {
      p.mesh.position.y = p.y + Math.sin(t * 0.9 + p.phase) * 0.25;
      p.mesh.rotation.y += dt * 0.2;
    });
    clouds.update(dt);
    fireflies.update(t, dt);
  };

  /** Walks the character toward its goal. Returns true while still walking. */
  const walkCharacter = (dt: number): boolean => {
    const body = character.group;
    const dx = goal.x - body.position.x;
    const dz = goal.z - body.position.z;
    const dd = Math.sqrt(dx * dx + dz * dz);
    if (dd <= 0.06) return false;
    const step = Math.min(dd, dt * 3.2);
    body.position.x += (dx / dd) * step;
    body.position.z += (dz / dd) * step;
    body.rotation.y += angDiff(body.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    return true;
  };

  const placeLabels = (): void => {
    const { w, h, offX, offY } = rig.view;
    for (const s of hotspots) {
      const el = labels[s.id];
      if (!el) continue;
      labelPoint.set(0, s.labelY, 0);
      s.group.localToWorld(labelPoint);
      labelPoint.project(camera);
      const visible = labelPoint.z < 1;
      el.style.visibility = visible ? "visible" : "hidden";
      if (visible) {
        const px = (labelPoint.x * 0.5 + 0.5) * w - offX;
        const py = (-labelPoint.y * 0.5 + 0.5) * h - offY;
        el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`;
      }
    }
  };

  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    if (!reduced) animateScenery(dt);

    const moving = walkCharacter(dt);
    character.update(dt, t, moving);
    if (wasMoving && !moving && focused) character.wave();
    wasMoving = moving;

    rig.update(dt, now, !focused);
    renderer.render(scene, camera);
    placeLabels();
  };
  raf = requestAnimationFrame(frame);

  return {
    focus(id) {
      if (id === null) {
        focused = false;
        goal.x = HOME.x;
        goal.z = HOME.z;
        rig.focus(null);
        return;
      }
      const spot = hotspots.find((o) => o.id === id);
      if (!spot) return;
      focused = true;
      goal.x = spot.fx;
      goal.z = spot.fz;
      rig.focus({ x: spot.x, z: spot.z, az: spot.az });
    },
    setDark: lights.applyTheme,
    setPanelOpen: rig.setPanelOpen,
    dispose() {
      cancelAnimationFrame(raf);
      rig.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const m = mesh.material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });
      character.dispose();
      clouds.dispose();
      fireflies.dispose();
      glowTexture.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    },
  };
}
