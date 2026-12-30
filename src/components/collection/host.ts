import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getImageProps } from "next/image";
import { Behavior, behavior, presenceEvent } from "@/companion/bridge";

// The portrait kiosk is a scale and lighting fixture, never a generated human.
// The optional GLB must be curated locally. Chat messages cannot set its URL.
export function host(scene: T.Scene, schedule: () => void) {
  const root = new T.Group();
  root.position.set(1.78, 0, -2.73);
  root.rotation.y = -1.87;
  scene.add(root);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let state: Behavior = behavior(),
    started = false,
    disposed = false;
  let mixer: T.AnimationMixer | undefined,
    active: T.AnimationAction | undefined;
  const clips = new Map<string, T.AnimationAction>();
  let indicator: T.MeshBasicMaterial | undefined;
  const stand = new T.Group();
  root.add(stand);
  function box(
    w: number,
    h: number,
    d: number,
    y: number,
    z: number,
    m: T.Material,
  ) {
    const node = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    node.position.set(0, y, z);
    stand.add(node);
  }
  function kiosk() {
    const bronze = new T.MeshStandardMaterial({
      color: 0x967253,
      roughness: 0.35,
      metalness: 0.86,
    });
    const black = new T.MeshStandardMaterial({
      color: 0x151515,
      roughness: 0.36,
      metalness: 0.55,
    });
    box(0.81, 0.085, 0.58, 0.0425, 0, black);
    box(0.76, 0.016, 0.54, 0.09, 0, bronze);
    box(0.23, 0.67, 0.12, 0.42, 0, bronze);
    box(0.92, 1.18, 0.1, 1.23, 0, bronze);
    box(0.89, 1.15, 0.04, 1.23, 0.05, black);
    indicator = new T.MeshBasicMaterial({ color: 0xffbc70 });
    box(0.7, 0.012, 0.01, 0.762, 0.075, indicator);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 670;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#0e1012";
    ctx.fillRect(0, 0, 512, 670);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffbd71";
    ctx.font = "500 25px Arial";
    ctx.letterSpacing = "5px";
    ctx.fillText("AI GUIDE   /   PREVIEW", 256, 606);
    ctx.fillStyle = "#fff";
    ctx.font = "500 50px Arial";
    ctx.letterSpacing = "0px";
    ctx.fillText("Sanjay Ramesh", 256, 538);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const screen = new T.Mesh(
      new T.PlaneGeometry(0.82, 1.03),
      new T.MeshBasicMaterial({ map, toneMapped: false }),
    );
    screen.position.set(0, 1.235, 0.078);
    stand.add(screen);
    const img = new Image();
    img.onload = () => {
      if (disposed) return;
      ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, 512, 424);
      map.needsUpdate = true;
      schedule();
    };
    img.src = getImageProps({
      src: "/images/profile.jpeg",
      width: 320,
      height: 256,
      alt: "",
    }).props.src;
  }
  function pose() {
    if (disposed) return;
    root.visible = state !== "hidden" && state !== "travelling";
    if (indicator)
      indicator.color.set(
        state === "thinking"
          ? 0xffffff
          : state === "explaining"
            ? 0xff982a
            : 0xffd39f,
      );
    if (mixer) {
      const next = clips.get(state) ?? clips.get("idle");
      if (next && next !== active) {
        active?.fadeOut(0.22);
        next.reset().fadeIn(0.22).play();
        active = next;
      }
      mixer.update(0);
    }
    schedule();
  }
  async function init() {
    if (process.env.NEXT_PUBLIC_GUIDE_AVATAR === "1") {
      try {
        const gltf = await new GLTFLoader().loadAsync("/collection/host.glb");
        const model = gltf.scene;
        const bounds = new T.Box3().setFromObject(model, true);
        const height = bounds.max.y - bounds.min.y;
        if (disposed) return;
        if (
          height < 1.3 ||
          height > 2.3 ||
          !gltf.animations.some((c) => c.name.toLowerCase() === "idle")
        )
          throw Error("Invalid host asset");
        model.position.y -= bounds.min.y;
        root.add(model);
        mixer = new T.AnimationMixer(model);
        for (const clip of gltf.animations) {
          const name = clip.name.toLowerCase(),
            action = mixer.clipAction(clip);
          if (name !== "idle") action.setLoop(T.LoopOnce, 1);
          clips.set(name, action);
        }
        mixer.addEventListener("finished", () => {
          if (active) {
            active.fadeOut(0.2);
            active = clips.get("idle");
            active?.reset().fadeIn(0.2).play();
          }
        });
        const contact = new T.Mesh(
          new T.CircleGeometry(0.4, 32),
          new T.MeshBasicMaterial({
            color: 0,
            opacity: 0.48,
            transparent: true,
            depthWrite: false,
          }),
        );
        contact.scale.y = 0.68;
        contact.rotation.x = -Math.PI / 2;
        root.add(contact);
        pose();
        return;
      } catch {
        /* Text and the portrait fixture remain available. */
      }
    }
    if (!disposed) {
      kiosk();
      pose();
    }
  }
  function sync() {
    state = behavior();
    if (!started && state !== "hidden" && state !== "travelling") {
      started = true;
      void init();
    }
    pose();
  }
  window.addEventListener(presenceEvent, sync);
  sync();
  return {
    tick(dt: number, camera: T.Camera) {
      root.visible =
        state !== "hidden" &&
        state !== "travelling" &&
        camera.position.distanceTo(root.position) > 1.85;
      if (!root.visible || !mixer || reduced.matches) return false;
      mixer.update(dt);
      return true;
    },
    stop() {
      disposed = true;
      window.removeEventListener(presenceEvent, sync);
      mixer?.stopAllAction();
    },
  };
}
