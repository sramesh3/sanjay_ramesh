import { useEffect, useRef } from "react";
import { FastForward } from "lucide-react";
import { createPassage } from "./passage";
import { Place } from "./destinations";

export type Trip = { to: Place; door: boolean };

export default function Travel({
  trip,
  reveal,
  finish,
}: {
  trip: Trip | null;
  reveal: (p: Place) => void;
  finish: () => void;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  const passage = useRef<ReturnType<typeof createPassage>>(undefined);
  useEffect(
    () => () => {
      passage.current?.dispose();
      passage.current = undefined;
    },
    [],
  );
  useEffect(() => {
    if (!trip) return;
    const { door, to } = trip;
    const start = performance.now();
    const canvas = surface.current!;
    if (!door && !passage.current) passage.current = createPassage(canvas);
    let swapped = false,
      frame = 0;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function draw(now: number) {
      const phase = (now - start) / (door ? 1550 : 1650);
      if (phase >= 1 || motion.matches) return finish();
      if (!swapped && phase >= 0.3) {
        swapped = true;
        reveal(to);
      }
      if (!door && phase < 0.85) passage.current?.draw(phase);
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [finish, reveal, trip]);
  return (
    <div
      hidden={!trip}
      className={"travel " + (trip?.door ? "boarding" : "passage")}
    >
      <canvas ref={surface} aria-hidden="true" hidden={trip?.door} />
      {trip?.door && <div className="door-shot" />}
      {trip && (
        <button className="skip" onClick={finish} autoFocus>
          Skip travel <FastForward size={16} />
        </button>
      )}
    </div>
  );
}
