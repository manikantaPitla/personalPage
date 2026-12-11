import * as THREE from "three";
import { WARM, WARM_EMISSIVE, makeMaterial, put, rbox } from "../helpers";
import type { BuildingContext } from "./types";

/** About: a small house with a glossy accent-coloured roof. */
export function buildHouse({ accent }: BuildingContext): THREE.Group {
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
  return house;
}
