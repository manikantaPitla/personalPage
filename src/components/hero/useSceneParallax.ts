"use client";

import { useEffect, type RefObject } from "react";
import {
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

export interface SceneParallax {
  /** Pointer position from -1 to 1 (smoothed). */
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  /** 0 at the top of the page, 1 once the hero has scrolled out of view. */
  scrollProgress: MotionValue<number>;
  /** True when motion should be skipped entirely. */
  reduced: boolean;
  sceneX: MotionValue<number>;
  sceneY: MotionValue<number>;
  sceneRotateX: MotionValue<number>;
  sceneRotateY: MotionValue<number>;
}

const SPRING = { stiffness: 110, damping: 20, mass: 0.5 };

/**
 * Depth motion for the hero scene.
 * - Scroll drives the effect on every device, including phones.
 * - Pointer tilt is added only for fine pointers (mouse, trackpad).
 * - Reduced-motion users get a still scene.
 */
export function useSceneParallax(target: RefObject<HTMLElement | null>): SceneParallax {
  const reduced = useReducedMotion() ?? false;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, SPRING);
  const pointerY = useSpring(rawY, SPRING);

  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end start"] });

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (event: PointerEvent) => {
      rawX.set((event.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((event.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, rawX, rawY]);

  // The scene sits furthest back: it lags the page scroll slightly and tilts toward the pointer.
  const scrollLag = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const sceneX = useTransform(pointerX, (v) => v * -8);
  const pointerLift = useTransform(pointerY, (v) => v * -6);
  const sceneY = useTransform([scrollLag, pointerLift], ([lag, lift]: number[]) => lag + lift);
  const sceneRotateY = useTransform(pointerX, (v) => v * 4);
  const sceneRotateX = useTransform(pointerY, (v) => v * -3);

  return {
    pointerX,
    pointerY,
    scrollProgress: scrollYProgress,
    reduced,
    sceneX,
    sceneY,
    sceneRotateX,
    sceneRotateY,
  };
}
