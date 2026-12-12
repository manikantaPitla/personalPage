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
        <div className={`relative ${sizes[size]}`}>
            {/* Soft pulsing glow behind */}
            <div className="absolute inset-0 bg-accent opacity-10 dark:opacity-20 blur-md rounded-full animate-pulse" />
            {/* Morphing outer frame */}
            <div className="absolute inset-0 bg-accent-soft border border-accent/25 overflow-hidden animate-morph flex items-center justify-center shadow-2xl">
                {/* Morphing inner frame */}
                <div className="relative w-[96%] h-[96%] overflow-hidden bg-background animate-morph">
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
