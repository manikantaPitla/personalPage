import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader";
import type { CharacterConfig } from "@/config/world";
import { ball, pole } from "./helpers";

export interface CharacterOptions {
  accent: THREE.Color;
  reducedMotion: boolean;
  config: CharacterConfig;
  /** 0 to 1 while the model downloads, `null` when idle or finished. */
  onProgress?: (progress: number | null) => void;
}

export interface Character {
  /** Move and turn this group to move the character. It stands on the floor at y = 0. */
  group: THREE.Group;
  /** Call every frame. `moving` is true while walking to a new spot. */
  update: (dt: number, t: number, moving: boolean) => void;
  /** Plays the wave clip once, if the model has one. */
  wave: () => void;
  dispose: () => void;
}

interface Placeholder {
  figure: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
}

/** The built-in stand-in: a round figure in the accent colour. */
function buildPlaceholder(accent: THREE.Color): Placeholder {
  const figure = new THREE.Group();
  const body = ball(figure, 0.32, accent, 0, 0.92, 0);
  body.scale.set(1, 1.15, 0.8);
  ball(figure, 0.27, 0xe8b690, 0, 1.5, 0);
  const hair = ball(figure, 0.29, 0x20232f, 0, 1.58, -0.04);
  hair.scale.set(1, 0.7, 1);
  ball(figure, 0.035, 0x20232f, -0.09, 1.5, 0.25);
  ball(figure, 0.035, 0x20232f, 0.09, 1.5, 0.25);
  ball(figure, 0.09, 0xe8b690, -0.34, 0.9, 0);
  ball(figure, 0.09, 0xe8b690, 0.34, 0.9, 0);
  const legL = pole(figure, 0.09, 0.5, 0x27334f, -0.13, 0.28, 0);
  const legR = pole(figure, 0.09, 0.5, 0x27334f, 0.13, 0.28, 0);
  figure.scale.setScalar(0.9);
  return { figure, legL, legR };
}

function loadGltf(url: string, onProgress: (progress: number) => void): Promise<GLTF> {
  return import("three/examples/jsm/loaders/GLTFLoader").then(
    ({ GLTFLoader }) =>
      new Promise<GLTF>((resolve, reject) => {
        new GLTFLoader().load(
          url,
          resolve,
          (event) => {
            if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total);
          },
          reject
        );
      })
  );
}

/**
 * Scales the model to `height`, stands it on the floor, centres it and turns it.
 * Colour textures are read as-is: this scene's renderer works in plain (linear)
 * colour, so they look the way the model was painted instead of dark.
 */
function fitModel(model: THREE.Object3D, config: CharacterConfig): THREE.Group {
  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      const standard = material as THREE.MeshStandardMaterial;
      [standard.map, standard.emissiveMap].forEach((texture) => {
        if (texture) texture.encoding = THREE.LinearEncoding;
      });
      standard.needsUpdate = true;
    });
  });

  const wrapper = new THREE.Group();
  wrapper.add(model);
  let box = new THREE.Box3().setFromObject(model);
  let size = box.getSize(new THREE.Vector3());
  // Some tools export with Z pointing up and the face toward -Y. A person is taller
  // than they are deep, so a model whose tallest axis is Z is stood upright here.
  if (size.z > size.y) {
    model.rotation.x = -Math.PI / 2;
    box = new THREE.Box3().setFromObject(model);
    size = box.getSize(new THREE.Vector3());
  }
  if (size.y > 0) model.scale.multiplyScalar(config.height / size.y);
  box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y;
  wrapper.rotation.y = config.facingOffset;
  return wrapper;
}

function disposeModel(model: THREE.Object3D): void {
  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      const standard = material as THREE.MeshStandardMaterial;
      [standard.map, standard.emissiveMap, standard.normalMap, standard.roughnessMap].forEach(
        (texture) => texture?.dispose()
      );
      material.dispose();
    });
  });
}

/**
 * The character the visitor sees walking between buildings.
 *
 * It starts as the placeholder. If `config.modelUrl` is set, the model downloads
 * in the background and replaces it. If that fails, the placeholder stays.
 */
export function createCharacter(opts: CharacterOptions): Character {
  const { accent, reducedMotion, config, onProgress } = opts;
  const group = new THREE.Group();
  // The inner group carries the bobbing, so `group` can stay on the floor.
  const body = new THREE.Group();
  group.add(body);

  const placeholder = buildPlaceholder(accent);
  body.add(placeholder.figure);

  let model: THREE.Group | null = null;
  let mixer: THREE.AnimationMixer | null = null;
  let disposed = false;
  let idle: THREE.AnimationAction | null = null;
  let walk: THREE.AnimationAction | null = null;
  let waveAction: THREE.AnimationAction | null = null;
  let current: THREE.AnimationAction | null = null;
  let waving = false;
  let wasMoving = false;

  const play = (next: THREE.AnimationAction | null): void => {
    if (!next || next === current) return;
    next.reset().fadeIn(0.25).play();
    current?.fadeOut(0.25);
    current = next;
  };

  const attachModel = (gltf: GLTF): void => {
    const fitted = fitModel(gltf.scene, config);
    model = fitted;
    body.remove(placeholder.figure);
    body.add(fitted);

    if (gltf.animations.length > 0) {
      const animationMixer = new THREE.AnimationMixer(gltf.scene);
      mixer = animationMixer;
      const find = (name: RegExp): THREE.AnimationAction | null => {
        const clip = gltf.animations.find((c) => name.test(c.name));
        return clip ? animationMixer.clipAction(clip) : null;
      };
      idle = find(config.animations.idle);
      walk = find(config.animations.walk);
      waveAction = find(config.animations.wave);
      if (waveAction) {
        waveAction.setLoop(THREE.LoopOnce, 1);
        waveAction.clampWhenFinished = true;
        animationMixer.addEventListener("finished", (event) => {
          const finished = (event as unknown as { action: THREE.AnimationAction }).action;
          if (finished === waveAction) {
            waving = false;
            play(wasMoving ? walk : idle);
          }
        });
      }
      play(idle);
    }
  };

  const modelUrl = config.modelUrl;
  if (modelUrl) {
    onProgress?.(0);
    loadGltf(modelUrl, (p) => {
      if (!disposed) onProgress?.(p);
    })
      .then((gltf) => {
        if (disposed) {
          disposeModel(gltf.scene);
          return;
        }
        attachModel(gltf);
      })
      .catch((error: unknown) => {
        console.error("Character model could not load, showing the placeholder", error);
      })
      .finally(() => {
        if (!disposed) onProgress?.(null);
      });
  }

  return {
    group,
    update(dt, t, moving) {
      if (moving !== wasMoving && !waving) play(moving ? walk : idle);
      wasMoving = moving;
      mixer?.update(dt);

      const hasWalkClip = model !== null && walk !== null;
      if (moving && !hasWalkClip) {
        body.position.y = Math.abs(Math.sin(t * 11)) * 0.07;
      } else {
        body.position.y = reducedMotion ? 0 : Math.sin(t * 2) * 0.02;
      }

      if (model === null) {
        const swing = moving ? Math.sin(t * 11) * 0.7 : 0;
        placeholder.legL.rotation.x = moving ? swing : placeholder.legL.rotation.x * 0.8;
        placeholder.legR.rotation.x = moving ? -swing : placeholder.legR.rotation.x * 0.8;
      }
    },
    wave() {
      if (!waveAction || waving) return;
      waving = true;
      play(waveAction);
    },
    dispose() {
      disposed = true;
      mixer?.stopAllAction();
      if (model) disposeModel(model);
    },
  };
}
