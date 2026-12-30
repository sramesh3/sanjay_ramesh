import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { destinations, rooms, number } from "./destinations";

export const radius = 10;
export const bearing = (i: number) => 0.84 + (i * Math.PI) / 3;
const asset = "/collection/drive/";

function panel(
  width: number,
  height: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function dispose(root: T.Object3D) {
  const materials = new Set<T.Material>();
  root.traverse((node) => {
    if (
      node instanceof T.Mesh ||
      node instanceof T.Points ||
      node instanceof T.Sprite ||
      node instanceof T.Line
    ) {
      node.geometry.dispose();
      for (const m of [node.material].flat()) materials.add(m);
      if (node instanceof Reflector) node.dispose();
    }
  });
  for (const m of materials) {
    for (const t of Object.values(m)) if (t instanceof T.Texture) t.dispose();
    m.dispose();
  }
}

// Studio strips in linear HDR give the lacquer and glazing narrow moving highlights.
function softboxes(renderer: T.WebGLRenderer) {
  const env = new T.Scene();
  env.background = new T.Color(0.048, 0.046, 0.043);
  const box = new T.BoxGeometry();
  function light(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    level: number,
    warm = 0,
  ) {
    const m = new T.MeshBasicMaterial({
      color: new T.Color(
        level,
        level * (1 - 0.32 * warm),
        level * (1 - 0.64 * warm),
      ),
      side: T.DoubleSide,
    });
    const b = new T.Mesh(box, m);
    b.scale.set(w, h, d);
    b.position.set(x, y, z);
    env.add(b);
  }
  light(0, 6, 0, 13, 0.03, 11, 0.48);
  for (const side of [-1, 1]) {
    light(4 * side, 4, 0, 0.75, 0.05, 11, 5);
    light(0, 4, 4.8 * side, 7, 0.06, 0.45, 6);
    light(7 * side, 1.8, 0, 0.08, 0.62, 12, 1.4, 0.15);
    light(0, 1.8, 7 * side, 9, 0.58, 0.08, 1.4, 0.2);
    for (let i = -3; i <= 3; i++) {
      light(8 * side, 0.1, i * 2, 0.08, 2.1, 0.18, 1.45, 0.84);
      light(i * 2, 0.2, 8 * side, 0.14, 2, 0.08, 1.45, 0.84);
    }
  }
  light(0, -4, 0, 20, 0.06, 20, 0.05);
  const generator = new T.PMREMGenerator(renderer);
  const result = generator.fromScene(env, 0.015, 0.1, 30);
  generator.dispose();
  dispose(env);
  return result;
}

function ground() {
  // Sample the real reflected geometry through a slightly rough, seamed stone surface.
  const floor = new Reflector(new T.PlaneGeometry(44, 44), {
    textureWidth: 640,
    textureHeight: 416,
    multisample: 0,
    clipBias: 0.002,
  });
  const material = floor.material as T.ShaderMaterial;
  material.vertexShader =
    "varying vec2 slab;\n" +
    material.vertexShader.replace(
      "vUv = textureMatrix",
      "slab = position.xy; vUv = textureMatrix",
    );
  material.uniforms.power = { value: 0 };
  material.fragmentShader = `
 uniform float power;
 varying vec2 slab;
 float grain(vec2 uv){
   vec3 p=fract(uv.xyx*.1031);
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 void main(){
   vec2 p=slab;
   float r=length(p);
   vec2 seam=abs(fract(p/1.65+.5)-.5);
   float g=grain(floor(p*210.));
   float gloss=.003+.004*g;
   vec2 uv=vUv.xy/vUv.w;
   vec3 mirror=vec3(0.);
   for(int i=-2;i<=2;i++){
     mirror+=texture2D(tDiffuse,uv+vec2((g-.5)*.002,gloss*float(i))).rgb*.20;
   }
   float shadow=exp(-dot(p*vec2(.69,.38),p*vec2(.69,.38)));
   float key=.009+.029*exp(-r*r/22.)+.003*g;
   if(r>3.16 && min(seam.x,seam.y)<.002)key*=.55;
   vec3 col=vec3(key)*vec3(.98,.96,.96)+mirror*(.18+.09*g);
   col*=1.-.87*shadow;
   float az=atan(p.x,-p.y)-.84;
   float phi=mod(az+.523599,1.047198)-.523599;
   vec2 tile=vec2(abs(r*sin(phi)),r*cos(phi));
   float spot=length((tile-vec2(2.72,9.6))*vec2(.62,.34));
   col+=vec3(.34,.145,.055)*exp(-spot*3.);
   col+=vec3(.032,.026,.018)*exp(-abs(r-8.5)*.55);
   col+=vec3(.33,.132,.032)*exp(-abs(r-3.13)*14.);
   // The floor uses its own reflection shader, so project both beam cones here.
   float z=max(0.,p.y-2.);
   vec2 beam=vec2((abs(p.x)-.72-.09*z)/(.24+.23*z),(z-2.35)*.39);
   col+=vec3(.46,.61,.83)*power*exp(-dot(beam,beam))*smoothstep(.08,1.15,z);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
  // Preserve the reflector's projective varying in the replacement fragment.
  material.fragmentShader =
    "varying vec4 vUv; uniform sampler2D tDiffuse;\n" + material.fragmentShader;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.012;
  return floor;
}

export function studio(canvas: HTMLCanvasElement, tunnel = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new T.Scene();
  scene.background = new T.Color(0x101011);
  const camera = new T.PerspectiveCamera(33, 1, 0.052, 55);
  const env = softboxes(renderer);
  scene.environment = env.texture;
  const cube = new T.BoxGeometry();
  const solid = (color: number) => new T.MeshBasicMaterial({ color });
  const metal = (color: number, roughness = 0.5, metalness = 0.55) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const iron = metal(0x272629),
    rail = metal(0x6e6455, 0.32, 0.82),
    black = solid(0x090909),
    amber = solid(0xffb05a);
  const white = solid(0xffffff);
  white.color.multiplyScalar(4);
  const floor = ground();
  scene.add(floor);
  function box(
    group: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const b = new T.Mesh(cube, m);
    b.scale.set(w, h, d);
    b.position.set(x, y, z);
    group.add(b);
    return b;
  }
  function face(
    group: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    const b = new T.Mesh(new T.PlaneGeometry(w, h), m);
    b.position.set(x, y, z);
    group.add(b);
    return b;
  }
  function ring(r: number, h: number, t: number, m: T.Material) {
    const hoop = new T.Mesh(new T.TorusGeometry(r, t, 8, 160), m);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = h;
    scene.add(hoop);
  }
  if (!tunnel) {
    ring(3.12, 0.002, 0.016, amber);
    ring(3.19, 0, 0.017, rail);
    ring(3.04, 0, 0.009, black);
    ring(3.24, 3.77, 0.108, iron);
    ring(3.24, 3.69, 0.068, white);
    ring(3.4, 3.75, 0.012, amber);
  }
  box(scene, black, 0, 6.1, 0, 28, 0.2, 28);
  const wallMap = panel(512, 512, (c) => {
    c.fillStyle = "#171519";
    c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 8) {
      c.fillStyle = "#343133";
      c.fillRect(x, 0, 4, 512);
      c.fillStyle = "#524b45";
      c.fillRect(x, 0, 1, 512);
    }
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#000d");
    g.addColorStop(0.57, "#0002");
    g.addColorStop(1, "#000b");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  const wall = new T.MeshBasicMaterial({ map: wallMap });
  const glow = panel(128, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0, "#ff972000");
    g.addColorStop(0.45, "#ff992387");
    g.addColorStop(0.5, "#ffbc76bb");
    g.addColorStop(0.55, "#ff992387");
    g.addColorStop(1, "#ff972000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 512);
  });
  const halo = new T.MeshBasicMaterial({
    map: glow,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const brushed = panel(512, 512, (c) => {
    c.fillStyle = "#242326";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i++) {
      c.fillStyle = "rgba(190,184,170," + Math.random() * 0.07 + ")";
      c.fillRect(0, i, 512, 1);
    }
    const g = c.createRadialGradient(256, -100, 0, 256, -100, 620);
    g.addColorStop(0, "#ead5b3a0");
    g.addColorStop(0.74, "#0c0b0960");
    g.addColorStop(1, "#000b");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  const steel = new T.MeshBasicMaterial({ map: brushed });
  const doors = (tunnel ? [] : destinations).map((room, i) => {
    const bay = new T.Group();
    bay.rotation.y = bearing(i) + Math.PI;
    bay.position.set(
      Math.sin(bearing(i)) * radius,
      0,
      Math.cos(bearing(i)) * radius,
    );
    bay.userData.room = room;
    scene.add(bay);
    const sign = panel(1024, 224, (c) => {
      c.textAlign = "center";
      c.fillStyle = "#ffc582";
      c.font = "600 34px Arial";
      c.letterSpacing = "7px";
      c.fillText(
        number(i + 1) + "   /   " + rooms[room].toUpperCase(),
        512,
        52,
      );
      c.fillStyle = "#fff9f2";
      c.font = "500 90px Arial";
      c.letterSpacing = "10px";
      c.fillText(room.toUpperCase(), 512, 171);
    });
    const label = new T.MeshBasicMaterial({
      map: sign,
      transparent: true,
      toneMapped: false,
    });
    box(bay, iron, 0, 5, 0, 11.56, 2, 0.5);
    box(bay, black, 0, 3.97, 0.12, 5.9, 1.38, 0.48);
    const signMesh = face(bay, label, 0, 3.97, 0.38, 5.5, 1.2);
    box(bay, rail, 0, 3.3, 0.16, 5.3, 0.09, 0.42);
    box(bay, white, 0, 3.22, 0.19, 4.87, 0.024, 0.12);
    const leaves = [-1, 1].map((dir) => {
      const part = new T.Group();
      bay.add(part);
      box(part, steel, 0, 1.59, 0, 2.4, 3.2, 0.14);
      for (let j = 1; j <= 5; j++)
        box(part, black, 0, 0.54 * j, 0.078, 2.38, 0.012, 0.006);
      box(part, rail, -dir * 1.16, 1.6, 0.08, 0.062, 3.18, 0.05);
      box(part, amber, -dir * 1.1, 1.6, 0.1, 0.012, 3.15, 0.01);
      box(bay, iron, dir * 4.08, 2.1, 0, 3.35, 4.21, 0.34);
      face(bay, wall, dir * 4.25, 2.04, 0.19, 3.02, 4.06);
      box(bay, rail, dir * 2.56, 1.65, 0.24, 0.25, 3.3, 0.26);
      box(bay, amber, dir * 2.71, 1.65, 0.4, 0.032, 3.32, 0.04);
      face(bay, halo, dir * 2.71, 1.65, 0.44, 0.94, 3.32);
      face(bay, halo, dir * 5.32, 2.2, 0.74, 1.35, 4.4);
      for (let k = 0; k < 6; k++)
        box(bay, rail, dir * (3.12 + 0.356 * k), 2.05, 0.21, 0.014, 3.86, 0.04);
      box(bay, rail, dir * 4, 4.23, 0.2, 2.4, 0.055, 0.4);
      box(bay, black, dir * 5.47, 3, 0.32, 0.54, 6, 0.73);
      box(bay, amber, dir * 5.32, 2.2, 0.7, 0.035, 4.4, 0.03);
      box(bay, rail, dir * 4.2, 0.12, 0.23, 3.22, 0.24, 0.22);
      box(bay, iron, dir * 2.45, 1.65, -2.8, 0.1, 3.3, 5.6);
      for (let j = 1; j < 5; j++) {
        box(bay, amber, dir * 2.34, 1.6, -j * 1.3, 0.045, 3.2, 0.04);
        if (dir === 1) box(bay, white, 0, 3.19, -j * 1.3, 4.68, 0.024, 0.06);
      }
      return part;
    });
    box(bay, black, 0, 1.7, -5.6, 5, 3.4, 0.1);
    face(bay, label, 0, 1.7, -5.5, 4, 0.9);
    box(bay, iron, 0, 3.4, -2.8, 5, 0.34, 5.6);
    return { bay, leaves, open: 0, label, signMesh };
  });
  if (tunnel) {
    // Cross members and recessed strips surround the working section.
    for (const k of [-1, 1]) {
      box(scene, iron, k * 6.8, 3, 0, 0.3, 6, 17);
      box(scene, wall, k * 6.6, 2.4, 0, 0.11, 4.8, 16);
      box(scene, iron, 0, 3, k * 8, 14, 6, 0.24);
      box(scene, amber, k * 6.47, 0.38, 0, 0.08, 0.045, 16);
      for (let j = -7; j <= 7; j += 2) {
        box(scene, iron, k * 6.38, 2.45, j, 0.39, 4.9, 0.32);
        box(scene, white, k * 6.16, 2.65, j, 0.032, 3.35, 0.05);
        box(scene, amber, k * 6.1, 0.66, j, 0.11, 0.166, 0.06);
        if (k === 1) {
          box(scene, iron, 0, 4.84, j, 13, 0.48, 0.4);
          box(scene, white, 0, 4.57, j, 12, 0.04, 0.08);
        }
      }
    }
    for (let i = 0; i < 7; i++) {
      const lip = new T.Mesh(
        new T.TorusGeometry(2.05 - i * 0.1, 0.08, 8, 80),
        i === 1 ? amber : rail,
      );
      lip.position.set(0, 2.44, -6.5 - i * 0.18);
      scene.add(lip);
    }
  }
  const sky = new T.HemisphereLight(0xfff8ed, 0x565865, 0.28);
  scene.add(sky);
  const main = new T.DirectionalLight(0xfff6ee, 1.1);
  main.position.set(-4, 7, -3);
  scene.add(main);
  const rim = new T.DirectionalLight(0xd9e6ff, 1.1);
  rim.position.set(2, 4, 3);
  scene.add(rim);
  const draco = new DRACOLoader().setDecoderPath(asset).setWorkerLimit(1);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const body = new T.MeshPhysicalMaterial({
    color: 0x989ea6,
    roughness: 0.25,
    metalness: 0.84,
    clearcoat: 1,
    clearcoatRoughness: 0.13,
  });
  const glass = new T.MeshPhysicalMaterial({
    color: 0x182029,
    metalness: 0.18,
    roughness: 0.12,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1,
    depthWrite: false,
  });
  const bulbs = new T.MeshStandardMaterial({
    color: 0xf8faff,
    emissive: 0xd0e6ff,
    emissiveIntensity: 0.06,
  });
  const bloom = panel(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.074, "#f6fcffff");
    g.addColorStop(0.14, "#ebf6ffa5");
    g.addColorStop(0.41, "#b3ceff37");
    g.addColorStop(1, "#8ba4ff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const flare = new T.SpriteMaterial({
    map: bloom,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const lamps = [-0.71, 0.71].map((x) => {
    const sprite = new T.Sprite(flare);
    sprite.position.set(x, 0.62, -1.91);
    sprite.scale.setScalar(0.93);
    sprite.visible = false;
    scene.add(sprite);
    const s = new T.SpotLight(0xdceaff, 0, 11, 0.47, 0.69);
    s.position.set(x, 0.59, -1.96);
    s.target.position.set(x * 1.4, -0.06, -5);
    scene.add(s, s.target);
    return { s, sprite };
  });
  const car = new T.Group();
  scene.add(car);
  let closed = false;
  async function load() {
    const { scene: model } = await loader.loadAsync(asset + "458.glb");
    draco.dispose();
    if (closed) {
      dispose(model);
      return;
    }
    car.add(model);
    const dark = metal(0x3c3c40, 0.31, 0.84);
    const rotor = metal(0x393533, 0.46, 0.72);
    const seat = metal(0x191718, 0.69, 0.08);
    const tire = metal(0x101012, 0.79, 0.02);
    const red = metal(0x8c0a03, 0.29, 0.56);
    model.traverse((n) => {
      if (!(n instanceof T.Mesh)) return;
      if (n.name === "body") n.material = body;
      else if (n.name === "glass") n.material = glass;
      else if (n.name.startsWith("rim_") || n.name.startsWith("wheel"))
        n.material = dark;
      else if (n.name.startsWith("tire")) n.material = tire;
      else if (n.name === "brakes") n.material = red;
      else if (n.name.startsWith("brake")) n.material = rotor;
      else if (
        n.name.startsWith("interior") ||
        n.name === "leather" ||
        n.name === "plastic_gray" ||
        n.name === "carpet"
      )
        n.material = seat;
      else if (n.name === "lights" || n.name === "leds") n.material = bulbs;
      else if (n.name === "trim") n.material = metal(0x3c251e);
    });
    const ao = new T.TextureLoader().load(asset + "ao.png", () => {
      if (!closed) render();
    });
    const shade = face(
      car,
      new T.MeshBasicMaterial({
        map: ao,
        blending: T.MultiplyBlending,
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
        toneMapped: false,
      }),
      0,
      0.001,
      0,
      2.62,
      5.2,
    );
    shade.rotation.x = -Math.PI / 2;
    shade.renderOrder = 2;
    shade.raycast = () => {};
  }
  function render() {
    renderer.render(scene, camera);
  }
  function lights(on: boolean) {
    bulbs.emissiveIntensity = on ? 6 : 0.06;
    (floor.material as T.ShaderMaterial).uniforms.power.value = on ? 1 : 0;
    for (const { s, sprite } of lamps) {
      s.intensity = on ? 65 : 0;
      sprite.visible = on;
    }
    main.intensity = on ? 1.3 : 1.1;
  }
  function close() {
    closed = true;
    wallMap.dispose();
    glow.dispose();
    brushed.dispose();
    draco.dispose();
    dispose(scene);
    env.dispose();
    renderer.dispose();
  }
  return {
    renderer,
    scene,
    camera,
    doors,
    car,
    load,
    render,
    lights,
    close,
    body,
    floor,
  };
}
