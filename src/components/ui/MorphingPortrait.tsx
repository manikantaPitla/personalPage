import React from "react";
import Image from "next/image";

interface MorphingPortraitProps {
  name: string;
  src: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "w-[150px] h-[150px] sm:w-[200px] sm:h-[200px]",
  md: "w-[250px] h-[250px] sm:w-[300px] sm:h-[300px]",
  lg: "w-[300px] h-[300px] sm:w-[360px] sm:h-[360px]",
};

export default function MorphingPortrait({ name, src, size = "lg" }: MorphingPortraitProps) {
  if (!src) return null;

  return (
    <div className={`relative animate-float ${sizes[size]}`}>
      {/* Soft pulsing halo */}
      <div className="absolute -inset-6 bg-accent opacity-20 dark:opacity-25 blur-3xl rounded-full animate-pulse" />
      {/* Morphing glass frame */}
      <div className="absolute inset-0 glass overflow-hidden animate-morph flex items-center justify-center p-2">
        {/* Morphing inner frame */}
        <div className="relative w-full h-full overflow-hidden bg-background animate-morph">
          <Image
            src={src}
            alt={`Portrait of ${name}`}
            fill
            priority
            sizes="(max-width: 640px) 300px, 360px"
            className="object-cover object-center scale-[1.08] translate-y-1.5"
          />
        </div>
      </div>
    </div>
  );
}
