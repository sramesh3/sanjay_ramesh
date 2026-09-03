"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { FaBars, FaTimes } from "react-icons/fa";
import { profile } from "@/data/profile";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const [active, setActive] = useState<string>("about");
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const scrollPos = window.scrollY + window.innerHeight / 3;
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPos) {
          setActive(sec.id);
        }
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-4 pt-4">
      <motion.div style={{ scaleX }} className="fixed left-0 top-0 h-0.5 w-full origin-left bg-sky-300" />
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-4 py-3 text-white transition-all duration-300 md:px-6 ${
          scrolled
            ? "border-white/15 bg-slate-950/85 shadow-2xl shadow-black/30 backdrop-blur-xl"
            : "border-white/10 bg-slate-950/60 backdrop-blur-md"
        }`}
      >
        <Link href="#about" className="flex flex-col leading-none">
          <span className="text-lg font-semibold tracking-[0.18em] text-slate-200 uppercase">
            {profile.name}
          </span>
          <span className="hidden text-xs text-slate-400 md:block">
            Georgia Tech M.S. CS | Applied AI + Product Engineering
          </span>
        </Link>
        <ul className="hidden items-center gap-2 md:flex">
          {SECTIONS.map((sec) => (
            <li key={sec.id}>
              <Link
                href={`#${sec.id}`}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  active === sec.id
                    ? "bg-blue-500 text-white shadow-lg shadow-blue-500/25"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                {sec.label}
              </Link>
            </li>
          ))}
        </ul>
        <MobileMenu />
      </div>
    </nav>
  );
}

function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden relative">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-full border border-white/10 bg-white/5 p-2 text-white focus:outline-none"
      >
        {open ? <FaTimes size={24} /> : <FaBars size={24} />}
      </button>
      {open && (
        <ul className="absolute right-0 top-14 w-52 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/95 text-white shadow-2xl backdrop-blur-xl">
          {SECTIONS.map((sec) => (
            <li key={sec.id} className="border-b border-white/10 last:border-none">
              <Link
                href={`#${sec.id}`}
                onClick={() => setOpen(false)}
                className="block px-4 py-3 text-sm text-slate-200 hover:bg-white/8"
              >
                {sec.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
