"use client";

import { motion } from "framer-motion";
import { TypewriterEffect } from "./ui/TypewriterEffect";
import { WavyBackground } from "./ui/WavyBackground";
import { profile } from "@/data/profile";

export default function AboutSection() {
  const words = [
    {
      text: "Hi,",
      className: "text-white",
    },
    {
      text: "I'm",
      className: "text-white",
    },
    {
      text: "Sanjay",
      className: "text-blue-500 dark:text-blue-500",
    },
    {
      text: "Ramesh",
      className: "text-blue-500 dark:text-blue-500",
    },
  ];
  return (
    <WavyBackground
      className="w-full"
      colors={["#1d4ed8", "#0f766e", "#2563eb", "#0891b2"]}
      blur={6}
      waveOpacity={0.2}
      speed="slow"
    >
      <section
        id="about"
        className="z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-4 pt-24 pb-14 text-center md:px-8"
      >
        {/* Typewriter Heading */}
        <TypewriterEffect 
          words={words} 
          className="mb-8 text-white text-5xl font-bold md:text-6xl"
          cursorClassName="w-[4px] h-10 mx-1"
        />

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          viewport={{ once: true }}
          className="mx-auto mb-6 max-w-3xl text-lg text-slate-200 md:text-xl"
        >
          Georgia Tech Computer Science student building thoughtful iOS apps, ML systems, and polished web experiences.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 grid w-full max-w-4xl grid-cols-1 gap-3 md:grid-cols-4"
        >
          {[
            "GPA 4.0",
            "Georgia Tech CS",
            "AI, Mobile, Full-Stack",
            "Research + Industry Experience",
          ].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-white/12 bg-white/6 px-4 py-3 text-sm font-medium text-slate-100 backdrop-blur-sm"
            >
              {item}
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          viewport={{ once: true }}
          className="flex flex-col items-center justify-center gap-8 rounded-[2rem] border border-white/10 bg-slate-950/92 px-6 py-8 text-left shadow-[0_30px_80px_rgba(0,0,0,0.45)] md:flex-row md:px-10"
        >

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            viewport={{ once: true }}
            className="h-56 w-56 shrink-0 overflow-hidden rounded-[2rem] border border-white/15 shadow-xl shadow-black/30 md:h-64 md:w-64"
          >
            <img
              src="/images/profile.jpeg"
              alt="Sanjay Ramesh"
              className="object-cover object-top w-full h-full"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.75, duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-2xl text-white"
          >
            <p className="mb-4 max-w-2xl text-lg leading-8 text-slate-100">
              {profile.about[0]}
            </p>
            <p className="mb-6 text-base leading-7 text-slate-300">
              I enjoy building software that is useful, polished, and technically thoughtful, especially across mobile, web, and applied AI. I&apos;m most excited by roles where I can combine product thinking with strong engineering execution.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="#projects"
                className="inline-flex items-center justify-center rounded-full bg-blue-500 px-6 py-3 text-base font-semibold text-white transition hover:bg-blue-400"
              >
                View Projects
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-base font-semibold text-slate-100 transition hover:bg-white/10"
              >
                Contact Me
              </a>
            </div>
            <p className="mt-6 text-lg font-semibold text-white">
              Let&apos;s build something awesome together.
            </p>
          </motion.div>
        </motion.div>

      </section>
    </WavyBackground>
  );
}
