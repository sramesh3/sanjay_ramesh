import { useEffect, useRef, useState } from "react";
import type { wind } from "./wind";

export default function WindCar({
  index,
  air,
  toggle,
}: {
  index: number;
  air: boolean;
  toggle: () => void;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  const current = useRef<ReturnType<typeof wind>>(undefined);
  const latest = useRef({ index, air, toggle });
  latest.current = { index, air, toggle };
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = false;
    const canvas = surface.current!;
    function stop() {
      current.current?.stop();
      current.current = undefined;
    }
    function fallback() {
      stop();
      if (!done) setReady(false);
    }
    canvas.addEventListener("webglcontextlost", fallback);
    async function start() {
      const { wind } = await import("./wind");
      if (done) return;
      const rig = wind(canvas, () => latest.current.toggle());
      current.current = rig;
      rig.set(latest.current.index, latest.current.air);
      await rig.start();
      if (!done && current.current) setReady(true);
    }
    start().catch(fallback);
    return () => {
      done = true;
      canvas.removeEventListener("webglcontextlost", fallback);
      stop();
    };
  }, []);
  useEffect(() => current.current?.set(index, air), [index, air]);
  return (
    <>
      <canvas
        ref={surface}
        className={"wind-car" + (ready ? " active-car" : "")}
        aria-hidden="true"
      />
      {ready && (
        <span className="rotate-car">
          Drag to rotate · Tap to toggle details
        </span>
      )}
    </>
  );
}
