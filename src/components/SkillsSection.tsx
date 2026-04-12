"use client";

import { motion } from "framer-motion";
import { Cover } from "./ui/Cover";
import { CardSpotlight } from "./ui/CardSpotlight";
import { profile } from "@/data/profile";

const skillSections = [
  { title: "Languages", items: profile.skills.languages },
  { title: "Frameworks", items: profile.skills.frameworks },
  { title: "Libraries", items: profile.skills.libraries },
  { title: "Tools", items: profile.skills.tools },
  { title: "Methodologies", items: profile.skills.methodologies },
  { title: "Certifications", items: profile.skills.certifications },
];

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="border-t border-white/8 bg-gradient-to-b from-slate-950 via-black to-slate-950 px-4 py-20"
    >
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl md:text-4xl lg:text-6xl font-semibold max-w-7xl mx-auto text-center relative z-20 py-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-800 via-neutral-700 to-neutral-700 dark:from-neutral-800 dark:via-white dark:to-white"
      >
        <Cover>Skills</Cover>
      </motion.h1>
      <p className="mx-auto mb-10 max-w-3xl text-center text-sm leading-7 text-slate-300">
        My toolkit spans application development, machine learning, and product-minded engineering work across research and industry projects.
      </p>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {skillSections.map((section) => (
          <CardSpotlight key={section.title} className="h-full min-h-72 w-full">
            <div className="text-neutral-200 mt-4 relative z-20">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-xl font-bold relative z-20 mb-10 text-white text-center"
              >
                {section.title}
              </motion.h2>
              <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
                {section.items.map((item) => (
                  <motion.span
                    key={item}
                    whileHover={{ scale: 1.05 }}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            </div>
          </CardSpotlight>
        ))}
      </div>
    </section>
  );
}
