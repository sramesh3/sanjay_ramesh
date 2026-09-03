"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { profile } from "@/data/profile";

const highlights = [
  "M.S. Computer Science",
  "Machine Learning",
  "Adobe + Georgia Tech",
];

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#060b17] px-5 pb-20 pt-24 sm:px-8 lg:min-h-[calc(100vh-4rem)] lg:px-12 lg:pt-32"
    >
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(125,211,252,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(125,211,252,0.05)_1px,transparent_1px)] bg-[size:42px_42px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_0%,black,transparent)]" />
      <div className="absolute -right-48 -top-48 -z-10 h-[38rem] w-[38rem] rounded-full bg-sky-500/12 blur-3xl" />
      <div className="absolute -bottom-56 -left-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-blue-700/15 blur-3xl" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Sanjay Ramesh</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Building useful AI systems with product-minded engineering.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
            Georgia Tech M.S. Computer Science student specializing in machine learning, with experience across applied AI, iOS, and full-stack systems.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {highlights.map((highlight) => (
              <span key={highlight} className="rounded-full border border-sky-200/15 bg-sky-200/5 px-3 py-1.5 text-sm text-sky-100">
                {highlight}
              </span>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#projects" className="rounded-full bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">
              View selected work
            </a>
            <a href={`mailto:${profile.contact.email}`} className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-200/40 hover:bg-white/5">
              Get in touch
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="absolute -inset-3 rounded-[2.25rem] border border-sky-300/15 bg-sky-300/5" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/15 bg-slate-900 shadow-2xl shadow-sky-950/50">
            <Image src="/images/profile.jpeg" alt="Sanjay Ramesh" fill priority sizes="(max-width: 1024px) 90vw, 430px" className="object-cover object-top" />
          </div>
          <div className="absolute -bottom-5 -left-5 rounded-2xl border border-white/10 bg-slate-950/90 px-4 py-3 shadow-xl backdrop-blur">
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" /> Current role</p>
            <p className="mt-1 text-sm font-medium text-white">Graduate Teaching Assistant, CS 7470</p>
          </div>
          <div className="absolute -right-5 top-8 rounded-2xl border border-sky-200/20 bg-slate-950/90 px-4 py-3 shadow-xl backdrop-blur">
            <p className="text-xs uppercase tracking-[0.18em] text-sky-200">Most recent internship</p>
            <p className="mt-1 text-sm font-medium text-white">Software Engineer Intern, Adobe</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
