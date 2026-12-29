"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  FastForward,
} from "lucide-react";
import Link from "next/link";
import { Mark, Wordmark } from "./Brand";
import { createSound } from "./sound";
import VaultStage from "./VaultStage";

const views = [
  {
    key: "showroom",
    label: "Showroom",
    title: "Sanjay Ramesh",
    link: "about",
    cta: "About me",
  },
  {
    key: "wheel",
    label: "Wheel detail",
    title: "Experience",
    link: "experience",
    cta: "View experience",
  },
  {
    key: "rear",
    label: "Rear view",
    title: "Projects",
    link: "projects",
    cta: "View projects",
  },
];
const classic = [
  "about",
  "experience",
  "projects",
  "skills",
  "education",
  "contact",
];

export default function Collection({ headline }: { headline: string }) {
  const [scene, setScene] = useState("vault");
  const [lights, setLights] = useState(false);
  const [missing, setMissing] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<ReturnType<typeof createSound> | null>(null);
  const intro = useRef<HTMLDivElement>(null);
  const index = views.findIndex((v) => v.key === scene);
  const view = views[index];
  const opening = scene === "opening";
  const inside = index >= 0;

  const navigate = useCallback((key: string) => {
    if (key === "vault") setLights(false);
    if (key !== "vault") {
      try {
        sessionStorage.setItem("collection-entered", "1");
      } catch {}
    }
    history.pushState(null, "", "#" + key);
    setScene(key);
  }, []);
  const arrive = useCallback(() => {
    audio.current?.quiet();
    navigate("showroom");
  }, [navigate]);
  const play = useCallback(() => audio.current?.engage(), []);
  useEffect(() => {
    function restore(event?: HashChangeEvent) {
      const key = location.hash.slice(1);
      if (classic.includes(key)) return location.replace("/portfolio#" + key);
      let entered = false;
      try {
        entered = !!sessionStorage.getItem("collection-entered");
      } catch {}
      setScene(
        views.some((v) => v.key === key) || key === "vault"
          ? key
          : entered && !event
            ? "showroom"
            : "vault",
      );
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("hashchange", restore);
      audio.current?.stop();
      audio.current = null;
    };
  }, []);
  useEffect(() => {
    if (inside) intro.current?.focus({ preventScroll: true });
    function keydown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (e.key === "Escape" && opening) arrive();
      if (!inside) return;
      if (e.key === "ArrowRight")
        navigate(views[(index + 1) % views.length].key);
      if (e.key === "ArrowLeft")
        navigate(views[(index + views.length - 1) % views.length].key);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [arrive, index, inside, opening, navigate]);
  function toggleAudio() {
    if (audio.current) {
      audio.current.stop();
      audio.current = null;
    } else if (window.AudioContext) {
      audio.current = createSound();
      audio.current.click();
    }
    setSound(!!audio.current);
  }
  function change(step: number) {
    audio.current?.click();
    navigate(views[(index + step + views.length) % views.length].key);
  }
  return (
    <main
      className={`collection ${inside ? "inside" : opening ? "opening" : "closed"}`}
    >
      <div id="room" aria-hidden="true">
        <div className="composition">
          <picture>
            <source
              media="(max-aspect-ratio: 1/1)"
              srcSet="/collection/hall-tall.webp"
            />
            <img
              id="hero-car"
              src="/collection/hall.webp"
              alt=""
              onError={() => setMissing(true)}
              onLoad={() => setMissing(false)}
              style={{ visibility: missing ? "hidden" : "visible" }}
            />
          </picture>
          {!missing && (
            <div
              className={"headlamps " + (lights && index === 0 ? "lit" : "")}
            >
              <i />
              <i />
            </div>
          )}
        </div>
        {index > 0 && <div key={view.key} className={"cut " + view.key} />}
      </div>
      {!inside && <VaultStage opening={opening} play={play} onEnter={arrive} />}
      <div className="shade" />
      <header className="topline">
        {inside ? (
          <button
            className="brand"
            onClick={() => navigate("vault")}
            aria-label="Return to vault"
          >
            <Mark />
          </button>
        ) : (
          <Mark />
        )}
        {inside && (
          <nav aria-label="Portfolio">
            {classic.map((key) => (
              <Link key={key} href={"/portfolio#" + key}>
                {key}
              </Link>
            ))}
          </nav>
        )}
        <div className="actions">
          <a
            className="resume"
            href="/Sanjay-Ramesh.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Résumé <ArrowUpRight size={16} />
          </a>
          <Link className="classic-link" href="/portfolio" prefetch={false}>
            Classic portfolio <ArrowUpRight size={17} />
          </Link>
        </div>
      </header>
      {!inside && (
        <div className="identity" inert={opening}>
          <div className="eyebrow">Private collection</div>
          <Wordmark />
          <p>
            Software Engineer <i /> Applied AI
          </p>
          <button className="primary" onClick={() => setScene("opening")}>
            Enter the collection <ArrowRight size={20} />
          </button>
        </div>
      )}
      {opening && (
        <button className="skip" onClick={arrive}>
          Skip intro <FastForward size={15} />
        </button>
      )}
      {inside && (
        <>
          <div className="caption" key={scene} tabIndex={-1} ref={intro}>
            <div className="eyebrow">
              {index === 0 ? "Software engineering & applied AI" : view.label}
            </div>
            <h1>{view.title}</h1>
            {index === 0 && <p>{headline}</p>}
            <Link className="primary" href={"/portfolio#" + view.link}>
              {view.cta} <ArrowRight size={18} />
            </Link>
            {index === 0 && (
              <Link className="secondary" href="/portfolio#projects">
                Projects <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
          <div className="angles" role="group" aria-label="Camera views">
            <button onClick={() => change(-1)} aria-label="Previous camera">
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              0{index + 1} <b>/</b> 03 <em>{view.label}</em>
            </span>
            <button onClick={() => change(1)} aria-label="Next camera">
              <ChevronRight />
            </button>
          </div>
        </>
      )}
      <div className="tools">
        <button onClick={toggleAudio} aria-pressed={sound} aria-label="Sound">
          {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          <span>Sound {sound ? "on" : "off"}</span>
        </button>
        {index === 0 && !missing && (
          <button
            className="beams"
            aria-pressed={lights}
            aria-label="High beams"
            title="High beams"
            onClick={() => {
              audio.current?.click();
              setLights(!lights);
            }}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <path d="M11 5Q8 12 11 19C26 19 26 5 11 5ZM2 6H7M1 10H6M1 14H6M2 18H7" />
            </svg>
            <span>High beams</span>
          </button>
        )}
        {inside && (
          <button
            className="replay"
            onClick={() => navigate("vault")}
            aria-label="Replay entrance"
          >
            <RotateCcw size={17} />
            <span>Replay</span>
          </button>
        )}
      </div>
    </main>
  );
}
