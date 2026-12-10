"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import type { SkillGroup } from "@/types/portfolio";

export default function Skills({ data }: { data: SkillGroup[] }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="skills" className="py-24 band text-foreground transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeader eyebrow="Skills" title="Toolkit" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-12">
          {data.map((group, gi) => (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: gi * 0.1 }}
              className="glass glass-lift rounded-2xl p-6 md:p-7 flex flex-col gap-4"
            >
              {/* Category Title */}
              <h3 className="text-lg font-semibold text-foreground">{group.title}</h3>

              {/* Skills List */}
              <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    className="font-mono text-[12px] text-text-muted px-3 py-1.5 rounded-full border border-border-custom bg-foreground/[0.03] hover:text-accent hover:border-accent/50 transition-colors duration-200"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
