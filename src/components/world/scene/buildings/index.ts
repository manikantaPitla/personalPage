import * as THREE from "three";
import type { WorldId } from "../../types";
import type { Hotspot } from "../types";
import { buildHouse } from "./house";
import { buildMailbox } from "./mailbox";
import { buildOffice } from "./office";
import { buildTower, TOWER_ORB_HEIGHT } from "./tower";
import type { BuildingContext } from "./types";
import { buildWorkshop } from "./workshop";

/** Positions of the buildings and the height of each floating label. */
const SPOTS: Record<WorldId, { x: number; z: number; labelY: number }> = {
  about: { x: -3.5, z: -1.9, labelY: 3.3 },
  experience: { x: 3.5, z: -2.3, labelY: 4.7 },
  skills: { x: 3.7, z: 2.3, labelY: 5.5 },
  projects: { x: -3.3, z: 2.7, labelY: 2.8 },
  contact: { x: 0.5, z: 4.7, labelY: 2.4 },
};

/** Parts that move every frame. Each one exists only if its building does. */
export interface BuildingMotion {
  beacon: THREE.Mesh | null;
  orb: THREE.Mesh | null;
  orbGlow: THREE.Sprite | null;
  ring: THREE.Mesh | null;
  flag: THREE.Mesh | null;
}

export interface Buildings {
  hotspots: Hotspot[];
  motion: BuildingMotion;
}

export interface BuildingsOptions extends BuildingContext {
  island: THREE.Group;
  enabled: WorldId[];
  warmLights: THREE.PointLight[];
}

export { TOWER_ORB_HEIGHT };

export function buildBuildings(opts: BuildingsOptions): Buildings {
  const { island, enabled, warmLights } = opts;
  const hotspots: Hotspot[] = [];
  const motion: BuildingMotion = { beacon: null, orb: null, orbGlow: null, ring: null, flag: null };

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
    const lamp = new THREE.PointLight(0xffb36b, 1, 7, 2);
    lamp.position.set(x * 0.85, 1.4, z * 0.85);
    island.add(lamp);
    warmLights.push(lamp);
  };

  if (enabled.includes("about")) register("about", buildHouse(opts));
  if (enabled.includes("experience")) {
    const office = buildOffice(opts);
    motion.beacon = office.beacon;
    register("experience", office.group);
  }
  if (enabled.includes("skills")) {
    const tower = buildTower(opts);
    motion.orb = tower.orb;
    motion.orbGlow = tower.orbGlow;
    motion.ring = tower.ring;
    register("skills", tower.group);
  }
  if (enabled.includes("projects")) register("projects", buildWorkshop(opts));
  if (enabled.includes("contact")) {
    const mailbox = buildMailbox(opts);
    motion.flag = mailbox.flag;
    register("contact", mailbox.group);
  }
  return { hotspots, motion };
}
