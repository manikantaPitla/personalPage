"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import type { SkillGroup } from "@/types/portfolio";

export default function Skills({ data }: { data: SkillGroup[] }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-80px" });

    return (
        <section id="skills" className="py-24 bg-surface/30 text-foreground transition-colors duration-200">
            <div className="max-w-6xl mx-auto px-6">
                <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
                    <SectionHeader eyebrow="Skills" title="Toolkit" />
                </motion.div>

                <div className="flex flex-col mt-12">
                    {data.map((group, gi) => (
                        <motion.div
                            key={group.title}
                            initial={{ opacity: 0, y: 16 }}
                            animate={inView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: gi * 0.1 }}
                            className="flex flex-col md:flex-row md:items-center gap-4 md:gap-16 py-8 border-b border-border-custom first:border-t transition-colors duration-300 hover:bg-surface/50"
                        >
                            {/* Category Title */}
                            <div className="md:w-1/4 flex-shrink-0">
                                <h3 className="text-xl font-medium text-foreground">{group.title}</h3>
                            </div>

                            {/* Skills List */}
                            <div className="flex-1">
                                <p className="font-mono text-[13px] leading-relaxed text-text-muted/80">{group.skills.join(" · ")}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
