import * as THREE from "three";
import type { WorldId } from "../types";
import { angDiff, clamp } from "./helpers";

/** Size of the canvas and how far the view is shifted to make room for the panel. */
export interface RigView {
  w: number;
  h: number;
  offX: number;
  offY: number;
}

export interface CameraRigOptions {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  fov: number;
  reducedMotion: boolean;
  /** Buildings a tap can hit. */
  pickables: THREE.Object3D[];
  onPick: (id: WorldId) => void;
}

export interface FocusTarget {
  x: number;
  z: number;
  /** Camera azimuth that faces the target. */
  az: number;
}

export interface CameraRig {
  view: RigView;
  /** Moves the camera one step. `autoOrbit` lets it drift while the visitor is idle. */
  update: (dt: number, now: number, autoOrbit: boolean) => void;
  focus: (target: FocusTarget | null) => void;
  setPanelOpen: (open: boolean) => void;
  dispose: () => void;
}

/** Orbit, pinch-zoom and tap-to-pick, with smooth easing toward the target. */
export function createCameraRig(opts: CameraRigOptions): CameraRig {
  const { container, canvas, renderer, camera, fov, reducedMotion, pickables, onPick } = opts;

  const view: RigView = { w: 1, h: 1, offX: 0, offY: 0 };
  let az = 0.75;
  let pol = 1.02;
  let zoom = 1;
  let cAz = reducedMotion ? az : az - 1.1;
  let cPol = reducedMotion ? pol : pol - 0.15;
  let cZoom = reducedMotion ? 1 : 1.6;
  const tgt = new THREE.Vector3(0, 1, 0);
  const cTgt = new THREE.Vector3(0, 1, 0);
  let baseDist = 20;
  let tOffX = 0;
  let tOffY = 0;
  let panelOpen = false;
  let lastInput = 0;

  const setOffsets = (): void => {
    if (panelOpen && view.w >= 720) {
      tOffX = 210;
      tOffY = 0;
    } else if (panelOpen) {
      tOffX = 0;
      tOffY = view.h * 0.2;
    } else {
      tOffX = 0;
      tOffY = 0;
    }
  };

  const resize = (): void => {
    view.w = container.clientWidth || 1;
    view.h = container.clientHeight || 1;
    renderer.setSize(view.w, view.h, false);
    camera.aspect = view.w / view.h;
    baseDist = Math.min(54, Math.max(20, 9.2 / (Math.tan((fov * Math.PI) / 360) * camera.aspect)));
    setOffsets();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // ── Input ──
  const pointers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let pinchPrev = 0;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const onDown = (e: PointerEvent): void => {
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* some browsers refuse capture; dragging still works */
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = 0;
    pinchPrev = 0;
    lastInput = performance.now();
  };

  const onMove = (e: PointerEvent): void => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    lastInput = performance.now();
    if (pointers.size === 1) {
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      moved += Math.abs(dx) + Math.abs(dy);
      az -= dx * 0.006;
      pol = clamp(pol - dy * 0.005, 0.5, 1.38);
    } else if (pointers.size === 2) {
      p.x = e.clientX;
      p.y = e.clientY;
      const [a, b] = Array.from(pointers.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchPrev) zoom = clamp((zoom * pinchPrev) / dist, 0.5, 1.4);
      pinchPrev = dist;
      moved += 10;
    }
    p.x = e.clientX;
    p.y = e.clientY;
  };

  const pick = (clientX: number, clientY: number): void => {
    const rc = canvas.getBoundingClientRect();
    ndc.set(((clientX - rc.left) / rc.width) * 2 - 1, -((clientY - rc.top) / rc.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(pickables, true)[0];
    if (!hit) return;
    let o: THREE.Object3D | null = hit.object;
    while (o && !o.userData.hot) o = o.parent;
    if (o) onPick(o.userData.hot as WorldId);
  };

  const onUp = (e: PointerEvent): void => {
    if (!pointers.has(e.pointerId)) return;
    const wasTap = pointers.size === 1 && moved < 6;
    pointers.delete(e.pointerId);
    pinchPrev = 0;
    if (wasTap && e.type === "pointerup") pick(e.clientX, e.clientY);
  };

  const onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.5, 1.4);
    lastInput = performance.now();
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  return {
    view,
    update(dt, now, autoOrbit) {
      if (!reducedMotion && autoOrbit && now - lastInput > 3000) az += dt * 0.05;

      const k = 1 - Math.pow(0.002, dt);
      cAz += (az - cAz) * k;
      cPol += (pol - cPol) * k;
      cZoom += (zoom - cZoom) * k;
      cTgt.lerp(tgt, k);
      view.offX += (tOffX - view.offX) * k;
      view.offY += (tOffY - view.offY) * k;

      const dist = baseDist * cZoom;
      const sp = Math.sin(cPol);
      camera.position.set(
        cTgt.x + dist * sp * Math.sin(cAz),
        cTgt.y + dist * Math.cos(cPol),
        cTgt.z + dist * sp * Math.cos(cAz)
      );
      camera.lookAt(cTgt);
      if (Math.abs(view.offX) + Math.abs(view.offY) > 0.5) {
        camera.setViewOffset(view.w, view.h, view.offX, view.offY, view.w, view.h);
      } else {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();
    },
    focus(target) {
      if (target === null) {
        zoom = 1;
        tgt.set(0, 1, 0);
        return;
      }
      az += angDiff(az, target.az);
      zoom = 0.78;
      tgt.set(target.x * 0.3, 1, target.z * 0.3);
    },
    setPanelOpen(open) {
      panelOpen = open;
      setOffsets();
    },
    dispose() {
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
    },
  };
}
