"use client";

import { motion } from "framer-motion";
import { profile } from "@/data/profile";

export default function ExperienceSection() {
  return (
    <section id="experience" className="bg-[#080d19] px-5 py-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Experience</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Research, teaching, and industry work.
        </h2>
        <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
          {profile.experience.map((item, index) => (
            <motion.article
              key={`${item.company}-${item.title}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              className="grid gap-5 py-8 md:grid-cols-[11rem_1fr]"
            >
              <p className="text-sm font-medium text-sky-200">{item.dateRange}</p>
              <div>
                <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-sm font-medium text-slate-400">{item.company}</p>
                <ul className="mt-5 grid gap-3 text-sm leading-6 text-slate-300">
                  {item.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
