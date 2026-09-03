"use client";

import { motion } from "framer-motion";
import { profile } from "@/data/profile";

export default function EducationSection() {
  const undergraduateEducation = profile.education.find((item) => item.degree.startsWith("B.S."));

  return (
    <section id="education" className="border-y border-white/10 bg-[#060b17] px-5 py-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">Education</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Grounded in computer science.</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {profile.education.map((item, index) => (
            <motion.article
              key={item.degree}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/[0.035] p-6"
            >
              <p className="text-sm font-medium text-sky-200">{item.school}</p>
              <h3 className="mt-3 text-2xl font-semibold text-white">{item.degree}</h3>
              {!item.degree.startsWith("B.S.") ? <p className="mt-2 text-sm text-slate-400">Specialization: {item.specializations.join(", ")}</p> : null}
              {item.gpa || item.completion ? (
                <p className="mt-5 text-sm text-slate-300">
                  {item.gpa ? `GPA ${item.gpa}` : ""}{item.gpa && item.completion ? "  ·  " : ""}{item.completion ? `Completed ${item.completion}` : ""}
                </p>
              ) : null}
            </motion.article>
          ))}
        </div>

        {undergraduateEducation ? (
          <div className="mt-10">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">Relevant coursework</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {undergraduateEducation.coursework.map((course) => (
                <span key={course} className="rounded-md border border-white/10 px-2.5 py-1.5 text-sm text-slate-300">{course}</span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
