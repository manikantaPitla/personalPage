import * as THREE from "three";
import { addGlow, pole, rbox } from "../helpers";
import type { BuildingContext } from "./types";

export interface Mailbox {
  group: THREE.Group;
  /** The little flag that waves. */
  flag: THREE.Mesh;
}

/** Contact: a mailbox on a post. */
export function buildMailbox({ accent, glowTexture }: BuildingContext): Mailbox {
  const mail = new THREE.Group();
  pole(mail, 0.07, 1.15, 0x8a7a6a, 0, 0.58, 0);
  rbox(mail, 0.75, 0.55, 1.05, 0.26, accent, 0, 1.35, 0, { gloss: true, r: 0.3 });
  const flag = rbox(mail, 0.05, 0.4, 0.22, 0.02, 0xff7a59, 0.45, 1.6, 0.1);
  addGlow(glowTexture, mail, accent, 1.3, 0, 1.35, 0, 0.35);
  return { group: mail, flag };
}
