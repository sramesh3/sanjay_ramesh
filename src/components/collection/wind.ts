import * as T from "three";
import { greet } from "@/companion/bridge";
import { host } from "./host";
import { studio } from "./studio";

// Illustrative streaks follow three-dimensional splines around the cabin.
// These are not measured or simulated aerodynamic data.
export function wind(canvas: HTMLCanvasElement, toggle: () => void) {
  const stage = studio(canvas, true);
  const { scene, camera, renderer, car } = stage;
  const abort = new AbortController(),
    opts = { signal: abort.signal };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const traces = new T.Group();
  scene.add(traces);
  const clock = { value: 0 };
  for (let i = 0; i < 11; i++) {
    const x = i < 7 ? 0.15 : (i % 2 ? 1 : -1) * (i < 9 ? 1.12 : 1.26);
    const h = i < 7 ? 0.42 + i * 0.24 : 0.28 + (i % 2) * 0.26;
    const lift = i < 7 ? 0.87 - i * 0.09 : 0;
    const spline = new T.CatmullRomCurve3([
      new T.Vector3(x, h, -6),
      new T.Vector3(x, h, -3.2),
      new T.Vector3(x, h + lift * 0.3, -2.2),
      new T.Vector3(x, h + lift * 0.58, -1.34),
      new T.Vector3(x, h + lift * 1.04, -0.26),
      new T.Vector3(x, h + lift, 1),
      new T.Vector3(x, h + lift * 0.65, 2.3),
      new T.Vector3(x, h + lift * 0.38, 4.6),
    ]);
    const line = new T.Mesh(
      new T.TubeGeometry(spline, 96, 0.009, 4, false),
      new T.ShaderMaterial({
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        uniforms: { clock, seed: { value: i * 0.31 } },
        vertexShader: `varying float t;
      void main(){t=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying float t;uniform float clock,seed;
      void main(){
       float pulse=pow(fract(2.8*t-clock+seed),6.);
       vec3 c=seed<.33?vec3(1.,.64,.29):vec3(.9,.95,1.);
       gl_FragColor=vec4(c,(.13+.73*pulse)*smoothstep(.03,.28,t)*(1.-smoothstep(.76,1.,t)));
      }`,
      }),
    );
    traces.add(line);
  }
  const colors = [0xc41412, 0x0c664e, 0xb9c1cb, 0x2c517e, 0xcd6c10, 0x3c393d];
  let az = 1.25,
    goal = az,
    h = 1.19,
    ready = false,
    stopped = false,
    frame = 0,
    last = 0;
  let display = -1;
  const target = new T.Color();
  const dist = 5.66;
  function schedule() {
    if (!stopped && ready && !frame) frame = requestAnimationFrame(render);
  }
  const companion = host(scene, schedule, true);
  function render(time: number) {
    frame = 0;
    const dt = Math.min((time - last) / 1000, 0.1);
    last = time;
    const rate = reduced.matches ? 1 : 1 - Math.exp(-dt * 6);
    az += rate * (goal - az);
    stage.body.color.lerp(target, rate);
    const w = canvas.clientWidth,
      height = canvas.clientHeight;
    if (w < 1 || height < 1) return;
    camera.position.set(-Math.sin(az) * dist, h, -Math.cos(az) * dist);
    camera.lookAt(0, 0.76, 0);
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan((4.73 * height) / (dist * w)),
    );
    camera.setViewOffset(w, height, -w * 0.173, 0, w, height);
    camera.updateProjectionMatrix();
    if (!reduced.matches) clock.value += dt * 0.95;
    const acting = companion.tick(dt, camera);
    stage.render();
    if (
      acting ||
      (traces.visible && !reduced.matches) ||
      Math.abs(goal - az) > 0.001 ||
      Math.abs(target.r - stage.body.color.r) > 0.001
    )
      schedule();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = Math.min(
      devicePixelRatio,
      1.6,
      Math.sqrt(980000 / Math.max(w * h, 1)),
    );
    renderer.setSize(Math.max(1, w * scale), Math.max(1, h * scale), false);
    schedule();
  }
  const ray = new T.Raycaster();
  let pointer = -1,
    lastX = 0,
    lastY = 0,
    moved = 0;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (pointer !== -1) return;
      pointer = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      moved = 0;
      canvas.setPointerCapture(pointer);
    },
    opts,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pointer) return;
      const x = e.clientX - lastX,
        y = e.clientY - lastY;
      moved += Math.hypot(x, y);
      lastX = e.clientX;
      lastY = e.clientY;
      az -= (x * 6) / canvas.clientWidth;
      goal = az;
      h = T.MathUtils.clamp(h + (y * 4) / canvas.clientHeight, 0.4, 3.4);
      schedule();
    },
    opts,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (pointer !== e.pointerId) return;
      pointer = -1;
      if (moved > 6) return;
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - box.left) * 2) / box.width - 1,
          1 - ((e.clientY - box.top) * 2) / box.height,
        ),
        camera,
      );
      const hit = ray.intersectObjects(
        companion.root.visible ? [car, companion.root] : [car],
        true,
      )[0];
      if (!hit) return;
      if (companion.root.getObjectById(hit.object.id)) greet();
      else toggle();
    },
    opts,
  );
  canvas.addEventListener(
    "lostpointercapture",
    (e) => {
      if (e.pointerId === pointer) pointer = -1;
    },
    opts,
  );
  window.addEventListener("resize", resize, opts);
  reduced.addEventListener("change", schedule, opts);
  return {
    async start() {
      await stage.load();
      if (!stopped) {
        ready = true;
        resize();
        stage.body.color.copy(target);
        render(performance.now());
      }
    },
    set(index: number, air: boolean) {
      const tint = colors[index % colors.length];
      if (target.getHex() !== tint) {
        if (index !== display && ready) companion.present();
        display = index;
        const angle = [1.25, 1.85, 2.52, 1.08, 1.57][index % 5];
        goal = az + Math.atan2(Math.sin(angle - az), Math.cos(angle - az));
        target.setHex(tint);
      }
      traces.visible = air;
      schedule();
    },
    stop() {
      stopped = true;
      abort.abort();
      cancelAnimationFrame(frame);
      companion.stop();
      stage.close();
    },
  };
}
