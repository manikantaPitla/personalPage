/**
 * Settings for the 3D character in /world.
 *
 * The current character is `public/models/mp_character.glb`. With no model set,
 * the world shows a built-in placeholder figure. To swap in a new character:
 *
 *   1. Put the file in `public/models/` (for example `public/models/mani.glb`).
 *   2. Set `modelUrl` below to `"/models/mani.glb"`.
 *   3. Redeploy. If the file is missing or broken, the placeholder shows again.
 *
 * Model checklist: glTF binary (.glb), one humanoid, standing upright or Z-up
 * (both are handled), ideally under 30k triangles and about 2 MB. Animations are
 * optional and found by clip name (see `animations`).
 */

export interface CharacterConfig {
  /** Path under /public, for example "/models/mani.glb". `null` = placeholder. */
  modelUrl: string | null;
  /** Height of the character on the island, in scene units (a house door is about 1). */
  height: number;
  /** Extra turn in radians if the model faces the wrong way (Math.PI = turn around). */
  facingOffset: number;
  /** Animation clips are matched by name. Any clip that is missing is skipped. */
  animations: {
    idle: RegExp;
    walk: RegExp;
    wave: RegExp;
  };
}

export const WORLD_CHARACTER: CharacterConfig = {
  modelUrl: "/models/mp_character.glb",
  height: 1.6,
  facingOffset: 0,
  animations: {
    idle: /idle|stand|breath/i,
    walk: /walk|run/i,
    wave: /wave|hello|greet/i,
  },
};
