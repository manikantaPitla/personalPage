import * as THREE from "three";
import type { WorldId } from "./types";

export interface WorldOptions {
  /** Element the canvas is added to. It must have a size. */
  container: HTMLElement;
  /** Floating label buttons, positioned over each building every frame. */
  labels: Partial<Record<WorldId, HTMLElement | null>>;
  /** Which buildings to build. */
  enabled: WorldId[];
  /** Primary colour (any CSS colour). Tints the glowing parts of the scene. */
  accent: string;
  dark: boolean;
  reducedMotion: boolean;
  onSelect: (id: WorldId) => void;
}

export interface WorldHandle {
  focus: (id: WorldId | null) => void;
  setDark: (dark: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  dispose: () => void;
}

interface Hotspot {
  id: WorldId;
  group: THREE.Group;
  x: number;
  z: number;
  fx: number;
  fz: number;
  labelY: number;
  az: number;
}

interface MatOpts {
  r?: number;
  m?: number;
  e?: THREE.Color | number;
  ei?: number;
  gloss?: boolean;
}

const WARM = 0xffd9a0;
const WARM_EMISSIVE = 0xffb85a;

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

function angDiff(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Box with smooth, rounded edges. */
function roundedBox(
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

function makeMaterial(color: THREE.Color | number, o: MatOpts = {}): THREE.Material {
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

function put(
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

const rbox = (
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

const ball = (
  p: THREE.Object3D,
  r: number,
  c: THREE.Color | number,
  x: number,
  y: number,
  z: number,
  o?: MatOpts
): THREE.Mesh => put(p, new THREE.SphereGeometry(r, 32, 24), makeMaterial(c, o), x, y, z);

const pole = (
  p: THREE.Object3D,
  r: number,
  h: number,
  c: THREE.Color | number,
  x: number,
  y: number,
  z: number,
  o?: MatOpts
): THREE.Mesh => put(p, new THREE.CylinderGeometry(r, r, h, 32), makeMaterial(c, o), x, y, z);

/** Positions of the buildings and where the avatar stands in front of each one. */
const SPOTS: Record<WorldId, { x: number; z: number; labelY: number }> = {
  about: { x: -3.5, z: -1.9, labelY: 3.3 },
  experience: { x: 3.5, z: -2.3, labelY: 4.7 },
  skills: { x: 3.7, z: 2.3, labelY: 5.5 },
  projects: { x: -3.3, z: 2.7, labelY: 2.8 },
  contact: { x: 0.5, z: 4.7, labelY: 2.4 },
};

export function createWorld(opts: WorldOptions): WorldHandle {
  const { container, labels, enabled, onSelect } = opts;
  let reduced = opts.reducedMotion;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const accent = new THREE.Color(opts.accent);
  const disposables: { dispose: () => void }[] = [];

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const dom = renderer.domElement;
  dom.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab";
  container.insertBefore(dom, container.firstChild);

  const scene = new THREE.Scene();
  const FOV = 36;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 140);

  // ── Lights ──
  const amb = new THREE.AmbientLight(0xffffff, 0.4);
  const hemi = new THREE.HemisphereLight(0xbcd0ff, 0x6a5a7a, 0.6);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.position.set(8, 13, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  const shadowCam = sun.shadow.camera as THREE.OrthographicCamera;
  shadowCam.left = -10;
  shadowCam.right = 10;
  shadowCam.top = 10;
  shadowCam.bottom = -10;
  shadowCam.near = 1;
  shadowCam.far = 36;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  const rim = new THREE.DirectionalLight(0x7f9bff, 0.5);
  rim.position.set(-8, 5, -9);
  scene.add(amb, hemi, sun, rim);
  const warmLights: THREE.PointLight[] = [];

  const setDark = (d: boolean): void => {
    amb.intensity = d ? 0.32 : 0.55;
    hemi.intensity = d ? 0.55 : 0.75;
    hemi.color.set(d ? 0x7f93d8 : 0xdbe8ff);
    hemi.groundColor.set(d ? 0x4a3d63 : 0xb9a99a);
    sun.intensity = d ? 1.05 : 1.1;
    sun.color.set(d ? 0xffb48a : 0xfff3e4);
    rim.intensity = d ? 0.9 : 0.3;
    rim.color.set(d ? 0x6d8cff : 0xbcd0ff);
    renderer.toneMappingExposure = d ? 1.12 : 1.0;
    warmLights.forEach((l) => {
      l.intensity = d ? 1.1 : 0.25;
    });
  };

  // ── Glow sprite texture ──
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  const gctx = glowCanvas.getContext("2d");
  if (gctx) {
    const gr = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    gctx.fillStyle = gr;
    gctx.fillRect(0, 0, 128, 128);
  }
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  disposables.push(glowTex);
  const addGlow = (
    parent: THREE.Object3D,
    color: THREE.Color | number,
    size: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.8
  ): THREE.Sprite => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    s.scale.set(size, size, 1);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  };

  const island = new THREE.Group();
  scene.add(island);

  // ── Island ──
  const grassProfile = [
    [0, 0],
    [6.5, 0],
    [6.9, -0.08],
    [7.05, -0.28],
    [7.0, -0.48],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const rockProfile = [
    [7.0, -0.48],
    [6.7, -0.95],
    [5.9, -1.8],
    [4.7, -3],
    [3.4, -4.3],
    [2.1, -5.4],
    [1, -6.2],
    [0, -6.6],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  put(
    island,
    new THREE.LatheGeometry(grassProfile, 72),
    makeMaterial(0x86cf86, { r: 0.8 }),
    0,
    0,
    0,
    true
  );
  put(
    island,
    new THREE.LatheGeometry(rockProfile, 72),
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
    const m = put(
      island,
      new THREE.CircleGeometry(r, 40),
      makeMaterial(0x6fbf78, { r: 0.9 }),
      x,
      0.012,
      z,
      true
    );
    m.rotation.x = -Math.PI / 2;
  });
  const pebbles: { mesh: THREE.Mesh; y: number; phase: number }[] = [];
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

  // ── Buildings ──
  const hotspots: Hotspot[] = [];
  const register = (id: WorldId, group: THREE.Group): void => {
    const { x, z, labelY } = SPOTS[id];
    group.position.set(x, 0, z);
    group.rotation.y = Math.atan2(-x, -z);
    group.userData.hot = id;
    island.add(group);
    const len = Math.sqrt(x * x + z * z);
    hotspots.push({
      id,
      group,
      x,
      z,
      fx: x + (-x / len) * 2.5,
      fz: z + (-z / len) * 2.5,
      labelY,
      az: Math.atan2(-x, -z),
    });
    const pl = new THREE.PointLight(0xffb36b, 1, 7, 2);
    pl.position.set(x * 0.85, 1.4, z * 0.85);
    island.add(pl);
    warmLights.push(pl);
  };
  const has = (id: WorldId): boolean => enabled.includes(id);

  let beacon: THREE.Mesh | null = null;
  let orb: THREE.Mesh | null = null;
  let orbGlow: THREE.Sprite | null = null;
  let ring: THREE.Mesh | null = null;
  let flag: THREE.Mesh | null = null;

  if (has("about")) {
    const house = new THREE.Group();
    rbox(house, 2.3, 1.55, 2.1, 0.2, 0xf6ead9, 0, 0.78, 0);
    const shape = new THREE.Shape();
    shape.moveTo(-1.45, 0);
    shape.lineTo(1.45, 0);
    shape.lineTo(0, 1.2);
    shape.lineTo(-1.45, 0);
    const roofGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.9,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 6,
      steps: 1,
    });
    roofGeo.translate(0, 0, -0.95);
    const roof = put(house, roofGeo, makeMaterial(accent, { gloss: true, r: 0.45 }), 0, 1.55, 0);
    roof.rotation.y = Math.PI / 2;
    rbox(house, 0.5, 0.95, 0.12, 0.1, 0x6b4a3a, 0, 0.48, 1.05);
    rbox(house, 0.46, 0.46, 0.1, 0.12, WARM, -0.72, 0.95, 1.05, { e: WARM_EMISSIVE, ei: 1.1 });
    rbox(house, 0.46, 0.46, 0.1, 0.12, WARM, 0.72, 0.95, 1.05, { e: WARM_EMISSIVE, ei: 1.1 });
    rbox(house, 0.34, 0.8, 0.34, 0.08, 0xd9654a, 0.6, 2.35, -0.4);
    put(
      house,
      new THREE.CylinderGeometry(0.45, 0.45, 0.06, 32),
      makeMaterial(0xe9e1d3),
      0,
      0.03,
      1.45,
      true
    );
    register("about", house);
  }

  if (has("experience")) {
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
    beacon = ball(office, 0.1, accent, 0.65, 4.55, -0.45, { e: accent, ei: 1.4 });
    addGlow(office, accent, 0.9, 0.65, 4.55, -0.45, 0.9);
    register("experience", office);
  }

  if (has("skills")) {
    const tower = new THREE.Group();
    [0x4f7dff, 0x2fc5a5, 0xffc857, 0xff7a59, 0x9b7bff].forEach((cl, i) => {
      const s = 1.75 - i * 0.24;
      const b = rbox(tower, s, 0.7, s, 0.24, cl, 0, 0.35 + i * 0.74, 0, { gloss: true, r: 0.35 });
      b.rotation.y = i * 0.4;
    });
    orb = ball(tower, 0.3, accent, 0, 4.5, 0, { e: accent, ei: 1.3 });
    orbGlow = addGlow(tower, accent, 1.6, 0, 4.5, 0, 0.85);
    ring = put(
      tower,
      new THREE.TorusGeometry(0.7, 0.035, 16, 80),
      makeMaterial(0xffffff, { e: 0xcfe0ff, ei: 0.6 }),
      0,
      4.5,
      0,
      true
    );
    ring.rotation.x = Math.PI / 2.4;
    register("skills", tower);
  }

  if (has("projects")) {
    const shop = new THREE.Group();
    rbox(shop, 2.7, 0.14, 1.35, 0.07, 0xc89a68, 0, 0.9, 0);
    [
      [-1.2, -0.55],
      [1.2, -0.55],
      [-1.2, 0.55],
      [1.2, 0.55],
    ].forEach(([x, z]) => pole(shop, 0.055, 0.9, 0x8a6a48, x, 0.45, z));
    rbox(shop, 0.85, 0.05, 0.58, 0.025, 0xc9cfdb, -0.55, 0.99, 0.2, { m: 0.6, r: 0.35 });
    const lid = rbox(shop, 0.85, 0.55, 0.04, 0.02, 0x2a3146, -0.55, 1.28, -0.08, {
      m: 0.3,
      r: 0.4,
    });
    lid.rotation.x = -0.2;
    const scr = rbox(shop, 0.74, 0.44, 0.02, 0.015, accent, -0.55, 1.29, -0.05, {
      e: accent,
      ei: 0.9,
    });
    scr.rotation.x = -0.2;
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
    pole(shop, 0.025, 0.6, 0x3a4258, -1.1, 1.27, -0.4);
    ball(shop, 0.12, WARM, -1.1, 1.62, -0.4, { e: WARM_EMISSIVE, ei: 1.4 });
    addGlow(shop, 0xffb85a, 0.9, -1.1, 1.62, -0.4, 0.8);
    rbox(shop, 0.62, 0.12, 0.62, 0.06, 0x5a6aa0, -0.1, 0.58, 1.25);
    rbox(shop, 0.62, 0.7, 0.1, 0.05, 0x5a6aa0, -0.1, 0.98, 1.55);
    pole(shop, 0.05, 0.5, 0x3a4258, -0.1, 0.28, 1.25);
    register("projects", shop);
  }

  if (has("contact")) {
    const mail = new THREE.Group();
    pole(mail, 0.07, 1.15, 0x8a7a6a, 0, 0.58, 0);
    rbox(mail, 0.75, 0.55, 1.05, 0.26, accent, 0, 1.35, 0, { gloss: true, r: 0.3 });
    flag = rbox(mail, 0.05, 0.4, 0.22, 0.02, 0xff7a59, 0.45, 1.6, 0.1);
    addGlow(mail, accent, 1.3, 0, 1.35, 0, 0.35);
    register("contact", mail);
  }

  // ── Stepping stones ──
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

  // ── Trees, bushes, flowers (seeded so the layout is stable) ──
  let seed = 11;
  const rnd = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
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
    const sz = 0.3 + rnd() * 0.15;
    if (nearBuilding(x, z, 2.2) || Math.hypot(x, z) < 1.4) continue;
    const bush = ball(island, sz, 0x58b97c, x, 0.18, z);
    bush.scale.y = 0.7;
  }
  for (let i = 0; i < 18; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.6 + rnd() * 4.9;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (nearBuilding(x, z, 1.8)) continue;
    pole(island, 0.012, 0.22, 0x4fb078, x, 0.11, z);
    ball(island, 0.065, [0xffd166, 0xff8fa3, 0xffffff, 0xb9a2ff][i % 4], x, 0.25, z).castShadow =
      false;
  }

  // ── Avatar ──
  const avatar = new THREE.Group();
  const body = ball(avatar, 0.32, accent, 0, 0.92, 0);
  body.scale.set(1, 1.15, 0.8);
  ball(avatar, 0.27, 0xe8b690, 0, 1.5, 0);
  const hair = ball(avatar, 0.29, 0x20232f, 0, 1.58, -0.04);
  hair.scale.set(1, 0.7, 1);
  ball(avatar, 0.035, 0x20232f, -0.09, 1.5, 0.25);
  ball(avatar, 0.035, 0x20232f, 0.09, 1.5, 0.25);
  ball(avatar, 0.09, 0xe8b690, -0.34, 0.9, 0);
  ball(avatar, 0.09, 0xe8b690, 0.34, 0.9, 0);
  const legL = pole(avatar, 0.09, 0.5, 0x27334f, -0.13, 0.28, 0);
  const legR = pole(avatar, 0.09, 0.5, 0x27334f, 0.13, 0.28, 0);
  avatar.scale.setScalar(0.9);
  avatar.position.set(0, 0, 0.9);
  island.add(avatar);
  const goal = { x: 0, z: 0.9 };

  // ── Clouds ──
  const clouds: { pivot: THREE.Group; speed: number }[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.85,
    emissive: 0xcfdcff,
    emissiveIntensity: 0.25,
  });
  disposables.push(cloudMat);
  for (let k = 0; k < 6; k++) {
    const pivot = new THREE.Group();
    const cg = new THREE.Group();
    [
      [0, 0, 0, 0.95],
      [0.95, -0.12, 0.25, 0.72],
      [-0.85, -0.18, -0.1, 0.65],
      [0.2, 0.2, -0.35, 0.6],
    ].forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), cloudMat);
      m.position.set(x, y, z);
      cg.add(m);
    });
    cg.position.set(10 + rnd() * 4, 5 + rnd() * 4.5, 0);
    cg.scale.setScalar(0.8 + rnd() * 0.7);
    pivot.rotation.y = rnd() * 6.28;
    pivot.add(cg);
    scene.add(pivot);
    clouds.push({ pivot, speed: 0.015 + rnd() * 0.025 });
  }

  // ── Fireflies ──
  const count = small ? 50 : 90;
  const fpos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2 + rnd() * 8;
    fpos[i * 3] = Math.cos(a) * r;
    fpos[i * 3 + 1] = -1 + rnd() * 8;
    fpos[i * 3 + 2] = Math.sin(a) * r;
  }
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
  const fmat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xffe0a0,
    size: 0.45,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const flies = new THREE.Points(fgeo, fmat);
  scene.add(flies);

  setDark(opts.dark);

  // ── Camera rig ──
  let az = 0.75;
  let pol = 1.02;
  let zoom = 1;
  let cAz = reduced ? az : az - 1.1;
  let cPol = reduced ? pol : pol - 0.15;
  let cZoom = reduced ? 1 : 1.6;
  const tgt = new THREE.Vector3(0, 1, 0);
  const cTgt = new THREE.Vector3(0, 1, 0);
  let baseDist = 20;
  let w = 1;
  let h = 1;
  let offX = 0;
  let offY = 0;
  let tOffX = 0;
  let tOffY = 0;
  let panelOpen = false;
  let lastInput = 0;

  const setOffsets = (): void => {
    if (panelOpen && w >= 720) {
      tOffX = 210;
      tOffY = 0;
    } else if (panelOpen) {
      tOffX = 0;
      tOffY = h * 0.2;
    } else {
      tOffX = 0;
      tOffY = 0;
    }
  };

  const resize = (): void => {
    w = container.clientWidth || 1;
    h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    baseDist = Math.min(54, Math.max(20, 9.2 / (Math.tan((FOV * Math.PI) / 360) * camera.aspect)));
    setOffsets();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  // ── Input ──
  const pointers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let pinchPrev = 0;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const onDown = (e: PointerEvent): void => {
    try {
      dom.setPointerCapture(e.pointerId);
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
  const onUp = (e: PointerEvent): void => {
    if (!pointers.has(e.pointerId)) return;
    const wasTap = pointers.size === 1 && moved < 6;
    pointers.delete(e.pointerId);
    pinchPrev = 0;
    if (wasTap && e.type === "pointerup") {
      const rc = dom.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rc.left) / rc.width) * 2 - 1,
        -((e.clientY - rc.top) / rc.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(
        hotspots.map((s) => s.group),
        true
      )[0];
      if (hit) {
        let o: THREE.Object3D | null = hit.object;
        while (o && !o.userData.hot) o = o.parent;
        if (o) onSelect(o.userData.hot as WorldId);
      }
    }
  };
  const onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.5, 1.4);
    lastInput = performance.now();
  };
  dom.addEventListener("pointerdown", onDown);
  dom.addEventListener("pointermove", onMove);
  dom.addEventListener("pointerup", onUp);
  dom.addEventListener("pointercancel", onUp);
  dom.addEventListener("wheel", onWheel, { passive: false });

  // ── Loop ──
  let focused = false;
  let last = performance.now();
  let t = 0;
  let raf = 0;
  const v = new THREE.Vector3();

  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    if (!reduced) {
      island.position.y = Math.sin(t * 0.8) * 0.2;
      if (orb && orbGlow && ring) {
        orb.position.y = 4.5 + Math.sin(t * 2) * 0.1;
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
      clouds.forEach((c) => {
        c.pivot.rotation.y += dt * c.speed;
      });
      flies.rotation.y += dt * 0.04;
      flies.position.y = Math.sin(t * 0.5) * 0.3;
      fmat.opacity = 0.6 + Math.sin(t * 1.7) * 0.2;
      if (!focused && now - lastInput > 3000) az += dt * 0.05;
    }

    // Avatar walks to its goal
    const dx = goal.x - avatar.position.x;
    const dz = goal.z - avatar.position.z;
    const dd = Math.sqrt(dx * dx + dz * dz);
    if (dd > 0.06) {
      const step = Math.min(dd, dt * 3.2);
      avatar.position.x += (dx / dd) * step;
      avatar.position.z += (dz / dd) * step;
      avatar.rotation.y += angDiff(avatar.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
      avatar.position.y = Math.abs(Math.sin(t * 11)) * 0.07;
      legL.rotation.x = Math.sin(t * 11) * 0.7;
      legR.rotation.x = -Math.sin(t * 11) * 0.7;
    } else {
      avatar.position.y = reduced ? 0 : Math.sin(t * 2) * 0.02;
      legL.rotation.x *= 0.8;
      legR.rotation.x *= 0.8;
    }

    // Camera
    const k = 1 - Math.pow(0.002, dt);
    cAz += (az - cAz) * k;
    cPol += (pol - cPol) * k;
    cZoom += (zoom - cZoom) * k;
    cTgt.lerp(tgt, k);
    offX += (tOffX - offX) * k;
    offY += (tOffY - offY) * k;
    const dist = baseDist * cZoom;
    const sp = Math.sin(cPol);
    camera.position.set(
      cTgt.x + dist * sp * Math.sin(cAz),
      cTgt.y + dist * Math.cos(cPol),
      cTgt.z + dist * sp * Math.cos(cAz)
    );
    camera.lookAt(cTgt);
    if (Math.abs(offX) + Math.abs(offY) > 0.5) camera.setViewOffset(w, h, offX, offY, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    // Labels
    for (const s of hotspots) {
      const el = labels[s.id];
      if (!el) continue;
      v.set(0, s.labelY, 0);
      s.group.localToWorld(v);
      v.project(camera);
      const visible = v.z < 1;
      el.style.visibility = visible ? "visible" : "hidden";
      if (visible) {
        const px = (v.x * 0.5 + 0.5) * w - offX;
        const py = (-v.y * 0.5 + 0.5) * h - offY;
        el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`;
      }
    }
  };
  resize();
  raf = requestAnimationFrame(frame);

  return {
    focus(id) {
      if (id === null) {
        focused = false;
        zoom = 1;
        tgt.set(0, 1, 0);
        goal.x = 0;
        goal.z = 0.9;
        return;
      }
      const s = hotspots.find((o) => o.id === id);
      if (!s) return;
      focused = true;
      goal.x = s.fx;
      goal.z = s.fz;
      az += angDiff(az, s.az);
      zoom = 0.78;
      tgt.set(s.x * 0.3, 1, s.z * 0.3);
    },
    setDark,
    setPanelOpen(open) {
      panelOpen = open;
      setOffsets();
    },
    dispose() {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerup", onUp);
      dom.removeEventListener("pointercancel", onUp);
      dom.removeEventListener("wheel", onWheel);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const m = mesh.material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });
      disposables.forEach((d) => d.dispose());
      fgeo.dispose();
      fmat.dispose();
      renderer.dispose();
      if (dom.parentElement === container) container.removeChild(dom);
      reduced = true;
    },
  };
}
