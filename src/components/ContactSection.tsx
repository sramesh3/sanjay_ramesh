"use client";

import { motion } from "framer-motion";
import { profile } from "@/data/profile";

export default function ContactSection() {
  return (
    <section id="contact" className="bg-[#080d19] px-5 py-24 sm:px-8 lg:px-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="mx-auto flex max-w-6xl flex-col justify-between gap-8 rounded-3xl border border-sky-200/15 bg-[linear-gradient(135deg,rgba(14,116,144,0.2),rgba(15,23,42,0.7))] p-8 sm:p-12 md:flex-row md:items-end"
      >
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Contact</p>
          <h2 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">Let&apos;s build something useful.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
            I&apos;m always glad to connect about engineering, applied AI, mobile products, and research.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${profile.contact.email}`} className="rounded-full bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">
            Email me
          </a>
          <a href={profile.contact.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-200/40 hover:bg-white/5">
            LinkedIn
          </a>
        </div>
      </motion.div>
    </section>
  );
}
