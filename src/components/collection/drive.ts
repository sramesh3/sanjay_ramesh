import * as T from "three";
import { greet } from "@/companion/bridge";
import { host } from "./host";
import { bearing, radius, studio } from "./studio";
import { destinations, Room } from "./destinations";

export type View = {
  mode: "orbit" | "walk";
  home: boolean;
  near: number;
  hint: string;
};
type Position = {
  angle: number;
  distance: number;
  height: number;
  yaw: number;
  pitch: number;
  mode: View["mode"];
  offset: number;
};
const clamp = T.MathUtils.clamp;
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const initial = (mobile: boolean): Position => ({
  angle: 0.84 + Math.PI,
  distance: mobile ? 9 : 6.92,
  height: 1.21,
  yaw: 0.84,
  pitch: mobile ? -0.054 : -0.028,
  mode: "orbit",
  offset: 1,
});
export function drive(
  canvas: HTMLCanvasElement,
  show: (v: View) => void,
  enter: (room: Room) => void,
) {
  const stage = studio(canvas);
  const { camera, car, doors, renderer } = stage;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let width = canvas.clientWidth,
    height = canvas.clientHeight;
  let pos = initial(width <= height),
    home = true;
  let goal: Position | undefined,
    selected = -1,
    near = -1;
  let frame = 0,
    last = 0,
    ready = false,
    dead = false;
  let previous = "",
    hint = "";
  const ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const held = new Set<string>();
  const stick = new T.Vector2();
  const abort = new AbortController(),
    events = { signal: abort.signal };
  function update() {
    const next = { mode: pos.mode, home, near, hint };
    const key = JSON.stringify(next);
    if (key !== previous) {
      previous = key;
      show(next);
    }
  }
  function schedule() {
    if (!dead && ready && !frame) frame = requestAnimationFrame(draw);
  }
  const companion = host(stage.scene, schedule);
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) {
      held.clear();
      stick.set(0, 0);
      return;
    }
    const scale = Math.min(
      devicePixelRatio,
      Math.sqrt(1790000 / (width * height)),
      1.75,
    );
    renderer.setSize(
      Math.round(width * scale),
      Math.round(height * scale),
      false,
    );
    if (home) {
      pos = initial(width <= height);
      goal = undefined;
    }
    schedule();
  }
  let focus = 0;
  const closeUp = new T.Vector3(),
    orientation = new T.Quaternion();
  function project(dt: number) {
    const portrait = width <= height;
    camera.position.set(
      Math.sin(pos.angle) * pos.distance,
      pos.height,
      Math.cos(pos.angle) * pos.distance,
    );
    camera.rotation.set(pos.pitch, pos.yaw + Math.PI, 0, "YXZ");
    camera.fov = portrait
      ? Math.min(86, Math.max(47, (32 * height) / width))
      : Math.min(65, Math.max(34, (65 * height) / width));
    if (pos.mode === "walk") camera.fov = Math.max(60, camera.fov);
    // Frame the guide only at the welcome view. Manual camera controls
    // always take precedence, and minimizing returns to the same scene.
    const stacked = portrait && height >= 680;
    const target =
      home && companion.engaged && (stacked || (width > 790 && !portrait))
        ? 1
        : 0;
    focus = motion.matches
      ? target
      : T.MathUtils.lerp(focus, target, 1 - Math.exp(-dt * 6));
    if (Math.abs(focus - target) < 0.002) focus = target;
    const offset = portrait ? -0.095 : -0.144;
    if (focus) {
      const guide = companion.root;
      closeUp
        .set(0, 1.53, 1.43)
        .applyQuaternion(guide.quaternion)
        .add(guide.position);
      camera.position.lerp(closeUp, focus);
      orientation.setFromEuler(
        new T.Euler(stacked ? 0.064 : -0.066, guide.rotation.y, 0, "YXZ"),
      );
      camera.quaternion.slerp(orientation, focus);
      camera.fov = T.MathUtils.lerp(camera.fov, stacked ? 56 : 39, focus);
    }
    camera.setViewOffset(
      width,
      height,
      width *
        T.MathUtils.lerp(
          offset * pos.offset,
          stacked ? 0 : Math.max(0.17, 214 / width),
          focus,
        ),
      portrait
        ? height * T.MathUtils.lerp(-0.013 * pos.offset, 0.225, focus)
        : 0,
      width,
      height,
    );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return focus !== target;
  }
  function animate(t: number) {
    if (!goal) return;
    const target = goal;
    const rate = motion.matches ? 1 : 1 - Math.exp(-6 * t);
    let delta = 0;
    for (const k of [
      "angle",
      "distance",
      "height",
      "yaw",
      "pitch",
      "offset",
    ] as const) {
      const d =
        k === "angle" || k === "yaw"
          ? turn(target[k] - pos[k])
          : target[k] - pos[k];
      pos[k] += d * rate;
      delta += Math.abs(d);
    }
    if (delta < 0.004 || rate === 1) {
      pos = { ...target };
      goal = undefined;
    }
  }
  function move(x: number, z: number) {
    const a = pos.angle;
    const nx = Math.sin(a) * pos.distance + x,
      nz = Math.cos(a) * pos.distance + z;
    pos.angle = Math.atan2(nx, nz);
    const rel = turn(
      pos.angle - bearing(Math.round((pos.angle - 0.84) / (Math.PI / 3))),
    );
    const edge =
      (radius - (Math.abs(rel) < 0.195 ? 0.62 : 1.08)) / Math.cos(rel);
    pos.distance = clamp(Math.hypot(nx, nz), 2.92, edge);
  }
  function draw(time: number) {
    frame = 0;
    if (!canvas.clientWidth) {
      held.clear();
      stick.set(0, 0);
      return;
    }
    const dt = clamp((time - last) / 1000, 0.006, 0.05);
    last = time;
    const f = Number(held.has("w")) - Number(held.has("s")) - stick.y;
    const r = Number(held.has("d")) - Number(held.has("a")) + stick.x;
    const moving = f !== 0 || r !== 0;
    if (moving) {
      if (pos.mode !== "walk" || goal) walk();
      const speed = (dt * 3.7) / Math.max(1, Math.hypot(f, r));
      move(
        (Math.sin(pos.yaw) * f - Math.cos(pos.yaw) * r) * speed,
        (Math.cos(pos.yaw) * f + Math.sin(pos.yaw) * r) * speed,
      );
    }
    animate(dt);
    const focusing = project(dt);
    let opening = false;
    near = -1;
    doors.forEach(({ bay, leaves, open, label, signMesh }, i) => {
      const len = Math.hypot(
        camera.position.x - bay.position.x,
        camera.position.z - bay.position.z,
      );
      const active =
        (selected < 0 || selected === i) &&
        len < 4.65 &&
        Math.abs(turn(pos.yaw - bearing(i))) < 0.94;
      if (active) near = i;
      const want = active || len < 2.4 ? 1 : 0;
      const next = motion.matches
        ? want
        : T.MathUtils.lerp(open, want, 1 - Math.exp(-5 * dt));
      doors[i].open = Math.abs(next - want) < 0.003 ? want : next;
      if (doors[i].open !== want) opening = true;
      leaves.forEach(
        (leaf, k) =>
          (leaf.position.x = (k ? 1 : -1) * (1.2 + 2.34 * doors[i].open)),
      );
      signMesh.visible = len > 5.4 && !(home && (width <= height || i !== 0));
      label.color.set(active ? 0xffcb8a : 0xffffff);
      if (active && len < 1.08 && moving && f > 0) {
        held.clear();
        stick.set(0, 0);
        pos.distance = 8.52;
        enter(destinations[i]);
      }
    });
    update();
    const acting = companion.tick(dt, camera);
    stage.render();
    if (goal || opening || moving || acting || focusing) schedule();
  }
  function reset() {
    held.clear();
    stick.set(0, 0);
    hint = "";
    selected = -1;
    goal = initial(width <= height);
    pos.mode = "orbit";
    home = true;
    schedule();
  }
  function orbit() {
    if (home) return;
    held.clear();
    stick.set(0, 0);
    hint = "";
    selected = -1;
    pos.mode = "orbit";
    const distance = width <= height ? 9 : 6.7;
    goal = {
      ...pos,
      distance,
      height: 1.42,
      pitch: Math.atan2(-0.7, distance),
      yaw: pos.angle + Math.PI,
      offset: 0,
    };
    schedule();
  }
  function walk() {
    goal = undefined;
    selected = -1;
    home = false;
    hint = "";
    pos.mode = "walk";
    pos.offset = 0;
    pos.height = 1.54;
    schedule();
  }
  function visit(i: number) {
    held.clear();
    stick.set(0, 0);
    hint = "";
    selected = i;
    home = false;
    pos.mode = "walk";
    const a = bearing(i);
    goal = {
      angle: a,
      distance: 5.62,
      height: 1.52,
      yaw: a,
      pitch: 0.025,
      offset: 0,
      mode: "walk",
    };
    schedule();
  }
  function cycle(direction: number) {
    const i =
      selected >= 0 ? selected : near >= 0 ? near : direction > 0 ? -1 : 0;
    visit((i + direction + destinations.length) % destinations.length);
  }
  function pick(x: number, y: number) {
    ray.setFromCamera(
      new T.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2),
      camera,
    );
    const hit = ray.intersectObjects(
      [
        car,
        ...doors.map((d) => d.bay),
        stage.floor,
        ...(companion.root.visible ? [companion.root] : []),
      ],
      true,
    )[0];
    if (!hit || hit.object === stage.floor) {
      const p = ray.ray.intersectPlane(ground, new T.Vector3());
      return p && Math.hypot(p.x, p.z) < 10
        ? { p, hint: "Walk here" }
        : undefined;
    }
    let n: T.Object3D | null = hit.object;
    while (n) {
      if (n === companion.root)
        return { guide: true, hint: "Ask Sanjay · AI guide" };
      if (n.userData.room) {
        const room: Room = n.userData.room;
        const i = destinations.indexOf(room);
        return { i, hint: (near === i ? "Enter " : "Approach ") + room };
      }
      n = n.parent;
    }
    const p = hit.point;
    const wheel =
      Math.abs(p.x) > 0.7 &&
      Math.min(Math.abs(p.z + 1.15), Math.abs(p.z - 1.49)) < 0.39 &&
      p.y < 0.73;
    const room: Room = wheel
      ? "skills"
      : p.y > 0.77
        ? "experience"
        : "projects";
    return {
      room,
      hint:
        room === "skills"
          ? "Inspect wheels · Skills"
          : room === "experience"
            ? "Take a seat · Experience"
            : "View bodywork · Projects",
    };
  }
  function tap(x: number, y: number) {
    const h = pick(x, y);
    if (!h) return;
    if (h.guide) greet();
    else if (h.room) enter(h.room);
    else if (h.i !== undefined) {
      if (h.i === near) enter(destinations[h.i]);
      else visit(h.i);
    } else if (h.p) {
      walk();
      const angle = Math.atan2(h.p.x, h.p.z);
      goal = {
        ...pos,
        angle,
        distance: clamp(Math.hypot(h.p.x, h.p.z), 2.92, 9),
      };
    }
  }
  const pointers = new Map<number, T.Vector2>();
  let dragged = false,
    total = 0,
    hoverTime = 0;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0 || !ready) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
      total = 0;
      dragged = pointers.size > 1;
      canvas.style.cursor = "grabbing";
    },
    events,
  );
  function zoom(delta: number) {
    goal = undefined;
    home = false;
    selected = -1;
    hint = "";
    pos.offset = 0;
    if (pos.mode === "orbit") {
      pos.distance = clamp(pos.distance + delta, 2.92, 9);
      pos.pitch = Math.atan2(0.7 - pos.height, pos.distance);
    } else move(-delta * Math.sin(pos.yaw), -delta * Math.cos(pos.yaw));
    schedule();
  }
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!ready) return;
      const p = pointers.get(e.pointerId);
      if (!p) {
        if (performance.now() - hoverTime < 48) return;
        hoverTime = performance.now();
        if (e.pointerType === "mouse" && !pointers.size) {
          hint = pick(e.clientX, e.clientY)?.hint ?? "";
          canvas.style.cursor = hint ? "pointer" : "grab";
          update();
        }
        return;
      }
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      total += Math.hypot(dx, dy);
      if (pointers.size > 1) {
        const other = [...pointers.values()].find((q) => q !== p)!;
        const old = p.distanceTo(other);
        p.set(e.clientX, e.clientY);
        zoom((old - p.distanceTo(other)) * 0.014);
        return;
      }
      p.set(e.clientX, e.clientY);
      if (total < 5 && !dragged) return;
      goal = undefined;
      home = false;
      dragged = true;
      selected = -1;
      pos.offset = 0;
      hint = "";
      if (pos.mode === "orbit") {
        pos.angle -= (dx * 5) / width;
        pos.yaw = pos.angle + Math.PI;
        pos.height = clamp(pos.height + (dy * 4) / height, 0.34, 3.48);
        pos.pitch = Math.atan2(0.72 - pos.height, pos.distance);
      } else {
        pos.yaw += (dx * 4) / width;
        pos.pitch = clamp(pos.pitch + (dy * 2.5) / height, -0.96, 0.84);
      }
      schedule();
    },
    events,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (pointers.delete(e.pointerId) && !dragged) tap(e.clientX, e.clientY);
      canvas.style.cursor = "grab";
    },
    events,
  );
  canvas.addEventListener(
    "lostpointercapture",
    (e) => pointers.delete(e.pointerId),
    events,
  );
  canvas.addEventListener(
    "pointerleave",
    () => {
      hint = "";
      update();
    },
    events,
  );
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      zoom(clamp(e.deltaY * 0.007, -0.72, 0.72));
    },
    { ...events, passive: false },
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        !ready ||
        !canvas.clientWidth ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.defaultPrevented ||
        canvas.closest("[inert]") ||
        document.querySelector(".expanded,.ask section") ||
        (e.target instanceof Element &&
          e.target.closest("input,select,textarea,.ask,[contenteditable]"))
      )
        return;
      const k = e.key.toLowerCase();
      if ("wasd".includes(k) && k.length === 1) {
        e.preventDefault();
        held.add(k);
        schedule();
      }
      if (k === "home" || k === "escape") {
        e.preventDefault();
        reset();
      }
      if (k === "arrowright" || k === "arrowleft") {
        e.preventDefault();
        if (!e.repeat) cycle(k === "arrowright" ? 1 : -1);
      }
      if (
        k === "enter" &&
        near >= 0 &&
        !(e.target instanceof Element && e.target.closest("button,a"))
      ) {
        e.preventDefault();
        enter(destinations[near]);
      }
    },
    { ...events, capture: true },
  );
  window.addEventListener(
    "keyup",
    (e) => held.delete(e.key.toLowerCase()),
    events,
  );
  window.addEventListener(
    "blur",
    () => {
      held.clear();
      stick.set(0, 0);
    },
    events,
  );
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  return {
    async start() {
      await stage.load();
      if (!dead) {
        resize();
        ready = true;
        draw(performance.now());
      }
    },
    reset,
    orbit,
    walk,
    cycle,
    lights(on: boolean) {
      stage.lights(on);
      schedule();
    },
    pad(x: number, y: number) {
      stick.set(x, y);
      schedule();
    },

    stop() {
      dead = true;
      sizeObserver.disconnect();
      abort.abort();
      cancelAnimationFrame(frame);
      companion.stop();
      stage.close();
    },
  };
}
