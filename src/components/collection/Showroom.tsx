import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Footprints,
  Rotate3D,
  Scan,
  Info,
} from "lucide-react";
import { destinations, Room } from "./destinations";
import type { drive, View } from "./drive";
import "./showroom.css";

export default function Showroom({
  lights,
  enter,
  active,
  onReady,
}: {
  lights: boolean;
  enter: (room: Room) => void;
  active: boolean;
  onReady: (ready: boolean) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ReturnType<typeof drive>>(undefined);
  const handler = useRef(enter);
  const beam = useRef(lights);
  handler.current = enter;
  beam.current = lights;
  const [state, setState] = useState<View>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const surface = canvas.current!;
    let cancelled = false;
    function fallback() {
      if (cancelled) return;
      setFailed(true);
      setState(undefined);
      controls.current?.stop();
      controls.current = undefined;
    }
    surface.addEventListener("webglcontextlost", fallback);
    async function init() {
      const { drive } = await import("./drive");
      if (cancelled) return;
      const rig = drive(
        surface,
        (v) => {
          if (!cancelled) setState(v);
        },
        (room) => handler.current(room),
      );
      controls.current = rig;
      await rig.start();
      if (!cancelled && controls.current) {
        rig.lights(beam.current);
        onReady(true);
      }
    }
    init().catch(fallback);
    return () => {
      cancelled = true;
      surface.removeEventListener("webglcontextlost", fallback);
      if (controls.current) {
        controls.current.stop();
        controls.current = undefined;
      }
    };
  }, [onReady]);
  useEffect(() => controls.current?.lights(lights), [lights]);
  const walking = state?.mode === "walk";
  function pad(e: React.PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (!el.hasPointerCapture(e.pointerId)) return;
    const box = el.getBoundingClientRect();
    const x = e.clientX - box.x - box.width / 2,
      y = e.clientY - box.y - box.height / 2;
    const k = Math.max(29, Math.hypot(x, y));
    el.style.setProperty("--x", (x / k) * 27 + "px");
    el.style.setProperty("--y", (y / k) * 27 + "px");
    controls.current?.pad(x / k, y / k);
  }
  return (
    <div
      hidden={!active}
      inert={!active}
      className={
        "live" + (state ? " ready" : "") + (state?.home ? " at-home" : "")
      }
    >
      <canvas
        ref={canvas}
        aria-label="3D showroom. Select the guide or use Ask Sanjay to chat. Drag to orbit. Use W A S D to walk, left and right arrows to approach doors, Enter to step inside and Home to return."
      />
      {!state && (
        <span className="load-status" role="status">
          {failed ? "Guided views · 3D unavailable" : "Loading 3D showroom…"}
        </span>
      )}
      {state && (
        <>
          <div className="drive-ui">
            {state.near >= 0 ? (
              <button
                className="step-in"
                onClick={() => enter(destinations[state.near])}
              >
                Enter {destinations[state.near]} <ChevronRight size={17} />
              </button>
            ) : (
              <span className="guidance">
                {state.hint ||
                  (walking
                    ? "Drag to look · Tap floor or use WASD"
                    : "Drag to orbit · Select the guide, car or door")}
              </span>
            )}
            <div className="drive-bar">
              <button
                onClick={() => controls.current?.cycle(-1)}
                aria-label="Previous door"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => controls.current?.orbit()}
                aria-label="Orbit car"
                aria-pressed={!walking}
              >
                <Rotate3D size={18} /> Orbit
              </button>
              <button
                onClick={() => controls.current?.walk()}
                aria-label="Walk"
                aria-pressed={walking}
              >
                <Footprints size={17} /> Walk
              </button>
              <button
                onClick={() => controls.current?.reset()}
                aria-label="Recenter camera"
                title="Recenter camera"
              >
                <Scan size={17} />
              </button>
              <button
                onClick={() => controls.current?.cycle(1)}
                aria-label="Next door"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <a
            className="model-credit"
            href="/collection/drive/credits.txt"
            target="_blank"
            rel="noopener"
            aria-label="3D model credits"
            title="Ferrari 458 Italia by vicent091036 · CC BY 4.0"
          >
            <Info size={15} />
          </a>
          {walking && (
            <div
              className="drive-pad"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                pad(e);
              }}
              onPointerMove={pad}
              onLostPointerCapture={(e) => {
                e.currentTarget.style.setProperty("--x", "0px");
                e.currentTarget.style.setProperty("--y", "0px");
                controls.current?.pad(0, 0);
              }}
            >
              <i />
            </div>
          )}
        </>
      )}
    </div>
  );
}
