import * as THREE from "three";

export interface Lights {
  /** Warm lamps near each building. Buildings add to this list. */
  warmLights: THREE.PointLight[];
  /** Re-tints every light for day or night. */
  applyTheme: (dark: boolean) => void;
}

export function createLights(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  smallScreen: boolean
): Lights {
  const amb = new THREE.AmbientLight(0xffffff, 0.4);
  const hemi = new THREE.HemisphereLight(0xbcd0ff, 0x6a5a7a, 0.6);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.position.set(8, 13, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(smallScreen ? 1024 : 2048, smallScreen ? 1024 : 2048);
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

  const applyTheme = (dark: boolean): void => {
    amb.intensity = dark ? 0.32 : 0.55;
    hemi.intensity = dark ? 0.55 : 0.75;
    hemi.color.set(dark ? 0x7f93d8 : 0xdbe8ff);
    hemi.groundColor.set(dark ? 0x4a3d63 : 0xb9a99a);
    sun.intensity = dark ? 1.05 : 1.1;
    sun.color.set(dark ? 0xffb48a : 0xfff3e4);
    rim.intensity = dark ? 0.9 : 0.3;
    rim.color.set(dark ? 0x6d8cff : 0xbcd0ff);
    renderer.toneMappingExposure = dark ? 1.12 : 1.0;
    warmLights.forEach((l) => {
      l.intensity = dark ? 1.1 : 0.25;
    });
  };

  return { warmLights, applyTheme };
}
