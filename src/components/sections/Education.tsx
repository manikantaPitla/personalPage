"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import Timeline from "@/components/ui/Timeline";
import type { EducationItem } from "@/types/portfolio";

export default function Education({ data }: { data: EducationItem[] }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const visibleEducation = data.filter((item) => item.isHidden !== true);

  const timelineEntries = visibleEducation.map((item) => ({
    year: item.year,
    title: item.title,
    subtitle: item.institution,
    description: item.description,
  }));

  return (
    <section
      id="education"
      className="py-24 bg-background text-foreground transition-colors duration-200"
    >
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeader eyebrow="Education / Training" title="Academic Background" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <Timeline items={timelineEntries} />
        </motion.div>
      </div>
    </section>
  );
}
