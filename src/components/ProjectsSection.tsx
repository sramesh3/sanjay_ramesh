// components/ProjectsSection.tsx
"use client";

import { motion } from "framer-motion";
import { ExpandableCardDemo } from "./ui/ExpandableCard";
import { Cover } from "./ui/Cover";

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      className="scroll-mt-24 border-t border-white/8 bg-gradient-to-b from-slate-950 via-black to-slate-950 py-20"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 md:px-8 lg:flex-row lg:items-start lg:px-10">
        <div className="lg:sticky lg:top-28 lg:w-[28%]">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="py-3 text-center text-4xl font-semibold text-transparent bg-gradient-to-b from-slate-200 via-slate-100 to-slate-400 bg-clip-text md:text-5xl lg:text-left lg:text-6xl"
          >
            <Cover>Projects</Cover>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-3 max-w-md text-center text-sm leading-7 text-slate-300 lg:text-left"
          >
            A mix of research, full-stack, mobile, and machine learning work. Each card expands with concrete technical details and outcomes.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-6 hidden rounded-3xl border border-white/10 bg-white/4 p-5 text-sm text-slate-300 lg:block"
          >
            Recruiter tip: start with `PopSign`, `Vertebra Segmentation`, and `SkillForge` for the clearest view of my strongest work.
          </motion.div>
        </div>

        <div className="lg:w-[72%]">
          <ExpandableCardDemo />
        </div>
      </div>
    </section>
  );
}
