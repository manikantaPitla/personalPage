"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import FloatingLayer from "@/components/hero/FloatingLayer";
import { useSceneParallax } from "@/components/hero/useSceneParallax";
import { HERO_SCENE } from "@/config/hero-scene";

/**
 * Layered hero: a glow, the desk scene and floating tech tiles, each moving at its own depth.
 * Lightweight by design: three small images and CSS transforms, no WebGL.
 */
export default function HeroScene({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const parallax = useSceneParallax(ref);

  return (
    <div
      ref={ref}
      className="relative mx-auto aspect-square w-[min(78vw,340px)] sm:w-[400px] lg:w-full lg:max-w-[540px] [perspective:1200px]"
    >
      <div
        aria-hidden
        className="absolute inset-[12%] rounded-full bg-accent opacity-20 blur-3xl dark:opacity-25"
      />

      <motion.div
        style={{
          x: parallax.reduced ? 0 : parallax.sceneX,
          y: parallax.reduced ? 0 : parallax.sceneY,
          rotateX: parallax.reduced ? 0 : parallax.sceneRotateX,
          rotateY: parallax.reduced ? 0 : parallax.sceneRotateY,
        }}
        className="absolute inset-0 will-change-transform [-webkit-mask-image:linear-gradient(to_bottom,#000_80%,transparent)] [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]"
      >
        <Image
          src={HERO_SCENE.scene.src}
          alt={`${name} coding at a desk with two screens`}
          fill
          priority
          sizes="(max-width: 640px) 78vw, (max-width: 1024px) 400px, 540px"
          className="object-contain"
        />
      </motion.div>

      {HERO_SCENE.floaters.map((layer) => (
        <FloatingLayer key={layer.id} layer={layer} parallax={parallax} />
      ))}
    </div>
  );
}
