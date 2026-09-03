"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { profile } from "@/data/profile";

const featuredProjects = profile.projects.slice(0, 3);
const additionalProjects = profile.projects.slice(3);

export default function ProjectsSection() {
  return (
    <section id="projects" className="border-y border-white/10 bg-[#060b17] px-5 py-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Selected work</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Projects with technical depth.</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-400">
            A focused selection of applied AI, research, and full-stack work, followed by additional projects.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {featuredProjects.map((project, index) => (
            <motion.article
              key={project.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -8 }}
              whileTap={{ scale: 0.99 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] shadow-lg shadow-black/10 transition-shadow hover:border-sky-200/30 hover:shadow-sky-950/30"
            >
              <div className="relative h-44 overflow-hidden border-b border-white/10 bg-slate-900">
                <Image src={project.imageSrc} alt="" fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-sky-300">{project.dateRange}</p>
                <h3 className="mt-3 text-xl font-semibold text-white">{project.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{project.description}</p>
                <ul className="mt-5 space-y-2 text-sm leading-6 text-slate-400">
                  {project.highlights.slice(0, 2).map((highlight) => (
                    <li key={highlight} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.techStack.slice(0, 4).map((technology) => (
                    <span key={technology} className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-slate-300">
                      {technology}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-14 border-t border-white/10 pt-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Additional projects</p>
          <div className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2">
            {additionalProjects.map((project) => (
              <article key={project.title} className="bg-[#0a101f] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white">{project.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{project.description}</p>
                  </div>
                  {project.dateRange ? <span className="shrink-0 text-xs text-slate-500">{project.dateRange}</span> : null}
                </div>
                <p className="mt-4 text-xs text-sky-200">{project.techStack.join(" · ")}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
