"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (d: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: d, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function About() {
  const { about } = PORTFOLIO_DATA;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="about" className="py-20 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6">
        <div ref={ref} className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-12 lg:gap-10 items-center">

          {/* ── Left: bio ── */}
          <div>
            <motion.div
              custom={0}
              variants={fadeUp}
              initial="hidden"
              animate={inView ? "show" : "hidden"}
            >
              <SectionHeader eyebrow="About Me" title={`Hi, I'm ${about.headingName}`} className="mb-6" />
            </motion.div>

            <motion.div
              custom={0.1}
              variants={fadeUp}
              initial="hidden"
              animate={inView ? "show" : "hidden"}
              className="space-y-4 pr-0 lg:pr-8"
            >
              <p className="text-foreground/85 text-[0.95rem] leading-[1.75] font-medium">
                {about.lead}
              </p>
              <p className="text-text-muted text-[0.9rem] leading-[1.75]">
                {about.body}
              </p>
              <p className="text-text-muted text-[0.9rem] leading-[1.75]">
                Outside of work I keep experimenting — mostly with new tools, open-source code and the occasional side project that never quite gets finished.
              </p>
            </motion.div>
          </div>

          {/* ── Right: 3D Developer Avatar ── */}
          <motion.div
            custom={0.15}
            variants={fadeUp}
            initial="hidden"
            animate={inView ? "show" : "hidden"}
            className="flex justify-center lg:justify-end mt-8 lg:mt-0"
          >
            <div className="relative w-full max-w-[500px] aspect-square">
              <Image 
                src="/mani-dev.png"
                alt={`${PORTFOLIO_DATA.name} - Developer Illustration`}
                fill
                unoptimized
                className="object-contain object-bottom drop-shadow-2xl"
                sizes="(max-width: 768px) 100vw, 500px"
              />
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
