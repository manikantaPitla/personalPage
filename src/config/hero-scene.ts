/**
 * Layered hero artwork. The layers were cut from `public/mani-dev.png` (see `public/hero/`),
 * and every position is a percentage of that square canvas so the layers register exactly.
 */

export interface HeroSceneFloater {
  id: string;
  src: string;
  /** Position and size as a percentage of the square scene. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** How far the layer is in front of the scene. Larger values move more. */
  depth: number;
  /** Delay (seconds) so the floaters bob out of step. */
  floatDelay: number;
}

export interface HeroSceneConfig {
  /** File name of the artwork the layers were cut from. */
  sourceFile: string;
  scene: { src: string };
  floaters: HeroSceneFloater[];
}

export const HERO_SCENE: HeroSceneConfig = {
  sourceFile: "mani-dev.png",
  scene: { src: "/hero/scene.webp" },
  floaters: [
    {
      id: "react",
      src: "/hero/react.webp",
      x: 9.326,
      y: 8.643,
      w: 16.553,
      h: 20.703,
      depth: 1,
      floatDelay: 0,
    },
    {
      id: "code",
      src: "/hero/code.webp",
      x: 79.395,
      y: 8.643,
      w: 13.428,
      h: 16.064,
      depth: 1.6,
      floatDelay: 1.8,
    },
  ],
};

/** True when the profile avatar is the artwork these layers were cut from. */
export function isHeroSceneArtwork(avatarUrl: string): boolean {
  return avatarUrl.split("?")[0].endsWith(`/${HERO_SCENE.sourceFile}`);
}
