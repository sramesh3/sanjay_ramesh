"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Cover } from "./ui/Cover";

const ChatWidget = dynamic(
  () => import("@/components/ChatWidget"),
  { ssr: false }
);

export default function ChatSection() {
  return (
    <section
      id="chat"
      className="border-t border-white/8 bg-gradient-to-b from-black via-slate-950 to-black px-4 py-20"
    >
      <motion.h1
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-4xl lg:text-6xl font-semibold max-w-7xl mx-auto text-center relative z-20 py-6 bg-clip-text text-transparent bg-gradient-to-b from-neutral-800 via-neutral-700 to-neutral-700 dark:from-neutral-800 dark:via-white dark:to-white"
            >
              <Cover>Chat With Me</Cover>
            </motion.h1>
      <div className="mx-auto mt-6 grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="rounded-[2rem] border border-white/10 bg-white/4 p-7 text-slate-200 shadow-2xl shadow-black/20 backdrop-blur-sm"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
            Bonus Feature
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-white md:text-3xl">
            Ask about my background, projects, skills, or interests.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            This chatbot is powered by the same portfolio data that drives the site, so it can answer questions about my work more directly than a static resume.
          </p>
          <div className="mt-6 space-y-3 text-sm text-slate-300">
            <div className="rounded-2xl border border-white/8 bg-black/25 px-4 py-3">
              Try: “Tell me about your vertebra segmentation project.”
            </div>
            <div className="rounded-2xl border border-white/8 bg-black/25 px-4 py-3">
              Try: “What kind of roles are you interested in?”
            </div>
            <div className="rounded-2xl border border-white/8 bg-black/25 px-4 py-3">
              Try: “What did you do at Cox Enterprises?”
            </div>
          </div>
        </motion.div>
        <div className="max-w-2xl lg:max-w-none">
          <ChatWidget />
        </div>
      </div>
    </section>
  );
}
