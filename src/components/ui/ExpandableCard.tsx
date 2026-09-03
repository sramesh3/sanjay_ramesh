"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { profile, type ProjectItem } from "@/data/profile";

export function ExpandableCardDemo() {
  const [active, setActive] = useState<ProjectItem | boolean | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActive(false);
      }
    }

    if (active && typeof active === "object") {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  useOutsideClick(ref as React.RefObject<HTMLDivElement>, () => {
    if (active && typeof active === "object") {
      setActive(null);
    }
  });

  return (
    <>
      <AnimatePresence>
        {active && typeof active === "object" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 h-full w-full z-10"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {active && typeof active === "object" ? (
          <div className="fixed inset-0 grid place-items-center z-[100]">
            <motion.button
              key={`button-${active.title}-${id}`}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.05 } }}
              className="flex absolute top-2 right-2 lg:hidden items-center justify-center bg-white rounded-full h-6 w-6"
              onClick={() => setActive(null)}
            >
              <CloseIcon />
            </motion.button>
            <motion.div
              layoutId={`card-${active.title}-${id}`}
              ref={ref}
              className="flex max-h-screen w-full max-w-[560px] flex-col overflow-y-auto border border-white/10 bg-white dark:bg-neutral-900 sm:rounded-[2rem]"
            >
              <motion.div layoutId={`image-${active.title}-${id}`}>
                <img
                  width={200}
                  height={200}
                  src={active.imageSrc}
                  alt={active.title}
                  className="w-full h-80 lg:h-80 sm:rounded-tr-lg sm:rounded-tl-lg object-cover object-top"
                />
              </motion.div>

              <div>
                <div className="flex justify-between items-start p-4">
                  <div>
                    <motion.h3
                      layoutId={`title-${active.title}-${id}`}
                      className="font-bold text-neutral-700 dark:text-neutral-200"
                    >
                      {active.title}
                    </motion.h3>
                    <motion.p
                      layoutId={`description-${active.description}-${id}`}
                      className="text-neutral-600 dark:text-neutral-400"
                    >
                      {active.description}
                    </motion.p>
                    {active.dateRange ? (
                      <p className="mt-1 text-xs font-medium text-neutral-500 dark:text-neutral-500">
                        {active.dateRange}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="pt-4 relative px-4">
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-neutral-600 text-xs md:text-sm lg:text-base pb-10 flex flex-col items-start gap-4 dark:text-neutral-400 [mask:linear-gradient(to_bottom,white,white,transparent)] [scrollbar-width:none] [-ms-overflow-style:none] [-webkit-overflow-scrolling:touch]"
                  >
                    <ProjectCardContent project={active} />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
      <ul className="mx-auto flex max-w-3xl flex-col gap-4">
        {profile.projects.map((project) => (
          <motion.div
            layoutId={`card-${project.title}-${id}`}
            key={`card-${project.title}-${id}`}
            onClick={() => setActive(project)}
            className="cursor-pointer rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-4 transition hover:border-blue-400/30 hover:bg-white/[0.06]"
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <motion.div
                layoutId={`image-${project.title}-${id}`}
                className="h-24 w-24 flex-shrink-0 md:h-20 md:w-20"
              >
                <img
                  width={80}
                  height={80}
                  src={project.imageSrc}
                  alt={project.title}
                  className="h-full w-full rounded-lg object-cover object-top"
                />
              </motion.div>
              <div>
                <motion.h3
                  layoutId={`title-${project.title}-${id}`}
                  className="text-center font-bold text-white dark:text-neutral-200 md:text-left"
                >
                  {project.title}
                </motion.h3>
                <motion.p
                  layoutId={`description-${project.description}-${id}`}
                  className="mt-1 text-center text-sm leading-6 text-slate-300 dark:text-neutral-400 md:text-left"
                >
                  {project.description}
                </motion.p>
                {project.dateRange ? (
                  <p className="mt-1 text-center text-xs font-medium text-slate-400 md:text-left">
                    {project.dateRange}
                  </p>
                ) : null}
              </div>
            </div>
          </motion.div>
        ))}
      </ul>
    </>
  );
}

function ProjectCardContent({ project }: { project: ProjectItem }) {
  return (
    <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 mb-8">
      <p className="font-semibold">Tech Stack:</p>
      <ul className="list-disc list-inside">
        {project.techStack.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="font-semibold">Project Highlights:</p>
      <ul className="list-disc list-inside">
        {project.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      {project.notes?.length ? (
        <>
          <p className="font-semibold">Additional Notes:</p>
          <ul className="list-disc list-inside">
            {project.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

export const CloseIcon = () => {
  return (
    <motion.svg
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.05 } }}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-black"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </motion.svg>
  );
};
