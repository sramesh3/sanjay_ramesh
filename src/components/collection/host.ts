import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Behavior, behavior, presenceEvent } from "@/companion/bridge";
import { portrait } from "./portrait";
import { dispose } from "./studio";

function shadow(root: T.Group) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#000e");
  fade.addColorStop(0.54, "#0007");
  fade.addColorStop(1, "#0000");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const m = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    transparent: true,
    depthWrite: false,
  });
  for (const [x, z, w, d] of [
    [0, 0, 0.96, 0.65],
    [-0.13, 0.01, 0.21, 0.41],
    [0.13, 0.09, 0.21, 0.41],
  ]) {
    const shade = new T.Mesh(new T.PlaneGeometry(w, d), m);
    shade.rotation.x = -Math.PI / 2;
    shade.position.set(x, 0.001, z);
    shade.raycast = () => {};
    root.add(shade);
  }
}

export function host(scene: T.Scene, schedule: () => void, tunnel = false) {
  const root = new T.Group();
  if (tunnel) root.position.set(-1.54, 0, -2.11);
  else root.position.set(-0.25, 0, -2.7);
  const heading = tunnel ? -1.42 : -1.95;
  root.rotation.y = heading;
  scene.add(root);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let state: Behavior = behavior(),
    disposed = false;
  const rig = portrait();
  root.add(rig.model);
  shadow(root);
  // Keep small touch targets contiguous across gaps between fingers, arms
  // and clothing. Intersect this volume alongside the car for occlusion.
  const target = new T.Mesh(
    new T.BoxGeometry(0.54, 1.76, 0.32),
    new T.MeshBasicMaterial({ visible: false }),
  );
  target.position.y = 0.89;
  root.add(target);
  let mixer: T.AnimationMixer | undefined,
    active: T.AnimationAction | undefined;
  const clips = new Map<string, T.AnimationAction>();
  function play() {
    if (!mixer) return;
    const next =
      clips.get(reduced.matches ? "idle" : state) ?? clips.get("idle");
    if (next && next !== active) {
      active?.fadeOut(0.22);
      next.reset().fadeIn(0.22).play();
      active = next;
    }
    mixer.update(0);
  }
  // Optional owner-supplied upgrade. Never take a URI from a chat message.
  if (process.env.NEXT_PUBLIC_GUIDE_AVATAR === "1") {
    new GLTFLoader()
      .loadAsync("/collection/host.glb")
      .then((gltf) => {
        const model = gltf.scene;
        const box = new T.Box3().setFromObject(model, true);
        const height = box.max.y - box.min.y;
        if (
          disposed ||
          !(height >= 1.3 && height <= 2.3) ||
          !gltf.animations.some((c) => c.name.toLowerCase() === "idle")
        ) {
          dispose(model);
          return;
        }
        model.position.y -= box.min.y;
        root.remove(rig.model);
        dispose(rig.model);
        root.add(model);
        mixer = new T.AnimationMixer(model);
        for (const clip of gltf.animations) {
          const name = clip.name.toLowerCase(),
            action = mixer.clipAction(clip);
          if (name !== "idle") action.setLoop(T.LoopOnce, 1);
          clips.set(name, action);
        }
        mixer.addEventListener("finished", () => {
          active?.fadeOut(0.2);
          active = clips.get("idle");
          active?.reset().fadeIn(0.2).play();
        });
        play();
        schedule();
      })
      .catch(() => {
        /* Retain the locally modelled guide. */
      });
  }
  let elapsed = 0,
    welcome = !tunnel,
    yaw = 0,
    pitch = 0,
    gesture = 0,
    presenting = false;
  let wave = 0,
    explain = 0;
  function sync() {
    const next = behavior();
    if (state !== next) {
      welcome = !tunnel && state === "travelling" && next === "idle";
      presenting = false;
      elapsed = 0;
      state = next;
    }
    play();
    schedule();
  }
  window.addEventListener(presenceEvent, sync);
  reduced.addEventListener("change", sync);
  const direction = new T.Vector3();
  return {
    root,
    get engaged() {
      return (
        state === "attentive" || state === "thinking" || state === "explaining"
      );
    },
    present() {
      if (state === "idle" && tunnel) {
        elapsed = 0;
        presenting = true;
        schedule();
      }
    },
    tick(dt: number, camera: T.Camera) {
      direction.subVectors(camera.position, root.position);
      const distance = Math.hypot(direction.x, direction.z);
      root.visible =
        state !== "hidden" && state !== "travelling" && distance > 0.88;
      if (!root.visible) return false;
      const still = reduced.matches;
      if (mixer) {
        if (!still) mixer.update(dt);
        return !still;
      }
      elapsed += dt;
      const damp = still ? 1 : 1 - Math.exp(-dt * 8);
      const turn = Math.atan2(direction.x, direction.z) - heading;
      const look = T.MathUtils.clamp(
        Math.atan2(Math.sin(turn), Math.cos(turn)),
        -0.86,
        0.86,
      );
      const nod = Math.atan2(1.65 - direction.y, distance);
      const thinking = state === "thinking";
      const pulse = (length: number) =>
        still || elapsed >= length
          ? 0
          : Math.sin((Math.PI * elapsed) / length) ** 2;
      wave += ((welcome ? pulse(1.65) : 0) - wave) * damp;
      explain +=
        ((state === "explaining" || presenting ? pulse(1.8) : 0) - explain) *
        damp;
      const target = thinking ? 0.17 : 0;
      gesture += (target - gesture) * damp;
      yaw += (look - yaw) * damp;
      pitch += (T.MathUtils.clamp(nod, -0.22, 0.23) - pitch) * damp;
      rig.head.rotation.set(
        pitch +
          gesture +
          0.105 * wave +
          (state === "attentive" ? 0.1 * pulse(0.8) : 0),
        yaw * 0.78 - gesture + (presenting ? 0.48 * explain : 0),
        0.053 - 0.1 * explain,
        "YXZ",
      );
      rig.chest.rotation.y = yaw * 0.22;
      rig.chest.position.y = 2.8 * pulse(2.3);
      const blink = still ? 0 : Math.max(0, 1 - Math.abs(elapsed - 0.61) * 13);
      rig.eyes.scale.y = 1 - blink * 0.94;
      rig.left.shoulder.rotation.set(
        -0.08 - 0.27 * wave,
        0,
        -0.09 - 0.64 * wave,
      );
      rig.left.elbow.rotation.set(
        -0.19 - 1.85 * wave,
        0.12,
        0.11 - 0.61 * wave,
      );
      rig.right.shoulder.rotation.set(
        0.06 - 0.1 * explain,
        0,
        0.095 + 0.29 * explain,
      );
      rig.right.elbow.rotation.set(
        -0.35 - 1.01 * explain,
        -0.27 + 0.97 * explain,
        -0.11 + 0.15 * explain,
      );
      // Settle to a still reading pose. No perpetual render loop in the hall.
      return (
        !still &&
        (elapsed < 2.32 ||
          Math.abs(yaw - look) +
            Math.abs(pitch - T.MathUtils.clamp(nod, -0.22, 0.23)) >
            0.003)
      );
    },
    stop() {
      disposed = true;
      window.removeEventListener(presenceEvent, sync);
      reduced.removeEventListener("change", sync);
      mixer?.stopAllAction();
    },
  };
}
