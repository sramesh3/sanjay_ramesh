"use client";

import { useEffect, useRef } from "react";
import type { mountVault } from "./vault";

type Props = {
  onEnter: () => void;
  opening: boolean;
  play: () => void;
};

export default function VaultStage({ onEnter, opening, play }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const rig = useRef<ReturnType<typeof mountVault> | null>(null);
  const failed = useRef(false);
  const openingRef = useRef(opening);
  openingRef.current = opening;

  useEffect(() => {
    const surface = canvas.current!,
      image = poster.current!;
    const hall = document.querySelector<HTMLImageElement>("#hero-car")!;
    const portrait = matchMedia("(max-aspect-ratio: 1/1)");
    let current = 0;
    function reset() {
      current++;
      surface.style.opacity = "0";
      image.style.visibility = "visible";
      rig.current?.dispose();
      rig.current = null;
    }
    function fallback() {
      reset();
      failed.current = true;
      if (openingRef.current) onEnter();
    }
    async function prepare() {
      if (openingRef.current) return onEnter();
      reset();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (
        !surface.getContext("webgl2", {
          alpha: true,
          antialias: devicePixelRatio < 1.6,
          powerPreference: "high-performance",
        })
      )
        return fallback();
      const version = current;
      try {
        const [module] = await Promise.all([
          import("./vault"),
          image.decode(),
          hall.decode(),
        ]);
        if (version !== current) return;
        const stage = module.mountVault(surface, image, hall, portrait.matches);
        failed.current = false;
        rig.current = stage;
        resize();
        surface.style.opacity = "1";
        image.style.visibility = "hidden";
      } catch {
        if (version === current) fallback();
      }
    }
    function resize() {
      rig.current?.resize();
      if (!openingRef.current) rig.current?.render(0);
    }
    surface.addEventListener("webglcontextlost", fallback);
    portrait.addEventListener("change", prepare);
    window.addEventListener("resize", resize);
    void prepare();
    return () => {
      surface.removeEventListener("webglcontextlost", fallback);
      portrait.removeEventListener("change", prepare);
      window.removeEventListener("resize", resize);
      reset();
    };
  }, [onEnter]);

  useEffect(() => {
    if (!opening) return;
    if (
      failed.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return onEnter();
    let start = 0,
      id = 0,
      last = 0,
      slow = 0;
    const wait = performance.now();
    const room = document.getElementById("room")!;
    const safety = setTimeout(onEnter, 6500);
    function frame(now: number) {
      const stage = rig.current;
      if (!stage) {
        if (now - wait > 1300) return onEnter();
      } else {
        if (!start) {
          start = last = now;
          play();
        }
        if (now - last > 36 && ++slow === 4) stage.reduceResolution();
        last = now;
        const time = now - start;
        const t = Math.min(1, Math.max(0, (time - 1250) / 3300));
        const ease = 1 - Math.pow(1 - Math.min(t * 1.9, 1), 2);
        // Beyond the near plane the camera settles onto the hero composition.
        room.style.transform = `scale(${0.76 + 0.24 * ease})`;
        room.style.opacity = String(0.64 + 0.36 * Math.min(t * 2, 1));
        try {
          stage.render(time);
        } catch {
          return onEnter();
        }
        if (t === 1) return onEnter();
      }
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(safety);
      room.style.transform = "";
      room.style.opacity = "";
    };
  }, [opening, onEnter, play]);

  return (
    <div className="vault" aria-hidden="true">
      <picture>
        <source
          media="(max-aspect-ratio: 1/1)"
          srcSet="/collection/vault-tall.webp"
        />
        {/* The same decoded image is used by the shader. */}
        <img
          ref={poster}
          src="/collection/vault.webp"
          fetchPriority="high"
          alt=""
        />
      </picture>
      <canvas ref={canvas} />
    </div>
  );
}
