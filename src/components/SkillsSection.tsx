"use client";

import { motion } from "framer-motion";
import { profile } from "@/data/profile";

const skillSections = [
  { title: "Languages", items: profile.skills.languages },
  { title: "Frameworks", items: profile.skills.frameworks },
  { title: "Libraries", items: profile.skills.libraries },
  { title: "Tools", items: profile.skills.tools },
  { title: "Methods", items: profile.skills.methodologies },
  { title: "Certifications", items: profile.skills.certifications },
];

export default function SkillsSection() {
  return (
    <section id="skills" className="bg-[#080d19] px-5 py-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Toolkit</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">The tools behind the work.</h2>
        <div className="mt-12 grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {skillSections.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.04 }}
            >
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">{section.title}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {section.items.map((item) => (
                  <span key={item} className="rounded-md border border-white/10 bg-white/[0.035] px-2.5 py-1.5 text-sm text-slate-200">
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
