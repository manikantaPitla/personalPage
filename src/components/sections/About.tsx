"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import RichText from "@/components/ui/RichText";
import type { UnifiedPortfolioData } from "@/types/portfolio";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (d: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: d, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

interface AboutProps {
  data: UnifiedPortfolioData["about"];
  name: string;
  preferredName: string;
}

export default function About({ data, name, preferredName }: AboutProps) {
  const { lead, content, contentSecondary, photoUrl } = data;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="about" className="py-20 text-foreground transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6">
        <div
          ref={ref}
          className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-12 lg:gap-10 items-center"
        >
          {/* ── Left: bio ── */}
          <div>
            <motion.div
              custom={0}
              variants={fadeUp}
              initial="hidden"
              animate={inView ? "show" : "hidden"}
            >
              <SectionHeader
                eyebrow="About Me"
                title={`Hi, I'm ${preferredName}`}
                className="mb-6"
              />
            </motion.div>

            <motion.div
              custom={0.1}
              variants={fadeUp}
              initial="hidden"
              animate={inView ? "show" : "hidden"}
              className="space-y-4 pr-0 lg:pr-8"
            >
              <RichText
                content={lead}
                className="text-foreground/85 text-[0.95rem] leading-[1.75] font-medium"
              />
              <RichText
                content={content}
                className="text-text-muted text-[0.9rem] leading-[1.75]"
              />
              {contentSecondary && (
                <RichText
                  content={contentSecondary}
                  className="text-text-muted text-[0.9rem] leading-[1.75]"
                />
              )}
            </motion.div>
          </div>

          {/* ── Right: About Photo ── */}
          <motion.div
            custom={0.15}
            variants={fadeUp}
            initial="hidden"
            animate={inView ? "show" : "hidden"}
            className="flex justify-center lg:justify-end mt-8 lg:mt-0"
          >
            <div className="relative w-full max-w-[460px] aspect-square glass rounded-2xl overflow-hidden">
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-accent/25 via-transparent to-transparent"
              />
              <Image
                src={photoUrl}
                alt={`${name} - About Photo`}
                fill
                unoptimized
                className="object-contain object-bottom"
                sizes="(max-width: 768px) 100vw, 500px"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
