"use client";

import Image from "next/image";
import { motion, useTransform } from "framer-motion";
import type { HeroSceneFloater } from "@/config/hero-scene";
import type { SceneParallax } from "@/components/hero/useSceneParallax";

interface FloatingLayerProps {
  layer: HeroSceneFloater;
  parallax: SceneParallax;
}

/** One cut-out object in front of the scene. Nearer layers (higher depth) move further. */
export default function FloatingLayer({ layer, parallax }: FloatingLayerProps) {
  const { depth } = layer;
  const x = useTransform(parallax.pointerX, (v) => v * -10 * depth);
  const pointerLift = useTransform(parallax.pointerY, (v) => v * -8 * depth);
  const scrollRise = useTransform(parallax.scrollProgress, [0, 1], [0, -70 * depth]);
  const y = useTransform([scrollRise, pointerLift], ([rise, lift]: number[]) => rise + lift);

  return (
    <motion.div
      aria-hidden
      style={{
        left: `${layer.x}%`,
        top: `${layer.y}%`,
        width: `${layer.w}%`,
        height: `${layer.h}%`,
        x: parallax.reduced ? 0 : x,
        y: parallax.reduced ? 0 : y,
      }}
      className="pointer-events-none absolute will-change-transform"
    >
      <div
        className="relative h-full w-full animate-float motion-reduce:animate-none"
        style={{ animationDelay: `${layer.floatDelay}s` }}
      >
        <Image src={layer.src} alt="" fill sizes="120px" className="object-contain" />
      </div>
    </motion.div>
  );
}
