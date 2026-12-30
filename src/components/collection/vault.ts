import * as T from "three";
import { makeDrives } from "./mechanism";

const smooth = (a: number, b: number, t: number) =>
  T.MathUtils.smootherstep(t, a, b);

const layouts = {
  wide: {
    w: 1672,
    h: 941,
    jamb: 340,
    top: 175,
    bottom: 710,
    hub: 245,
    axis: 448,
    strip: 165,
  },
  tall: {
    w: 941,
    h: 1672,
    jamb: 211,
    top: 427,
    bottom: 1216,
    hub: 150,
    axis: 835,
    strip: 95,
  },
};

// The floor is horizontal in world space. Reproject its baked image through the
// initial lens so the expansion joints travel with the camera, then relight it.
const floorFragment = `
uniform sampler2D plate;
uniform sampler2D reflection;
uniform vec3 lens;
uniform float gap;
uniform float flood;
varying vec3 world;
void main(){
  vec2 uv = .5 + world.xy * lens.z / ((lens.z-world.z)*lens.xy);
  uv.y = world.z < 0. ? uv.y + world.z*.00069 : uv.y;
  vec3 concrete = texture2D(plate,uv).rgb;
  concrete *= 1.-smoothstep(0.,190.,-world.z)*.78;
  float spread = abs(world.x) / (1.+world.z*.0009);
  float aperture = 1.-smoothstep(gap, gap+60., spread);
  vec2 reflected = vec2(.5+world.x/lens.x, .17+world.z*.00055);
  reflected.y += (concrete.g-.1)*.23;
  vec3 light = texture2D(reflection,reflected).rgb;
  float weight = aperture * flood * exp(-world.z*.002);
  vec3 bounce = (light*.55+vec3(.24,.174,.104))*(.38+concrete.r*3.);
  gl_FragColor=vec4(concrete+weight*bounce*smoothstep(-190.,0.,world.z),1.);
  #include <colorspace_fragment>
}`;

export function mountVault(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  hall: HTMLImageElement,
  tall: boolean,
) {
  const { w, h, jamb, top, bottom, hub, axis, strip } =
    layouts[tall ? "tall" : "wide"];
  const D = 1250,
    half = w / 2,
    opening = half - jamb;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: devicePixelRatio < 1.6,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(
    (2 * Math.atan(h / (2 * D)) * 180) / Math.PI,
    w / h,
    2,
    4500,
  );
  const plate = new T.Texture(source),
    reflection = new T.Texture(hall);
  for (const t of [plate, reflection]) {
    t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }

  const key = new T.DirectionalLight(0xffebd7, 3);
  key.position.set(-230, 600, 370);
  const fill = new T.DirectionalLight(0xd5deef, 1.3);
  fill.position.set(320, -250, 200);
  const rim = new T.PointLight(0xffad58, 0, 1350);
  rim.position.set(0, 50, 245);
  scene.add(key, fill, rim, new T.HemisphereLight(0xfff2dc, 0x94897d, 1.1));

  // Allow the machined edges to reflect bright softboxes, dark gaps and
  // warm side strips, including highlights that are behind the viewer.
  const studio = document.createElement("canvas");
  studio.width = 512;
  studio.height = 256;
  const ctx = studio.getContext("2d")!;
  ctx.fillStyle = "#151412";
  ctx.fillRect(0, 0, 512, 256);
  for (const x of [12, 82, 162, 229, 316, 396, 469]) {
    ctx.fillStyle = x === 82 || x === 396 ? "#ffb461" : "#fff2dd";
    ctx.fillRect(x, 38, 14, 178);
    ctx.fillRect(x + 18, 38, 3, 178);
  }
  ctx.fillStyle = "#fff7ec";
  ctx.fillRect(0, 36, 512, 23);
  ctx.fillRect(0, 172, 512, 6);
  const environment = new T.CanvasTexture(studio);
  environment.mapping = T.EquirectangularReflectionMapping;
  environment.colorSpace = T.SRGBColorSpace;
  scene.environment = environment;
  scene.environmentIntensity = 2.1;

  const frame = new T.MeshBasicMaterial({ map: plate });
  const metal = new T.MeshStandardMaterial({
    color: 0x34302b,
    roughness: 0.3,
    metalness: 0.83,
  });
  const gasket = new T.MeshStandardMaterial({
    color: 0x191717,
    roughness: 0.6,
  });
  const leaf = new T.MeshBasicMaterial({ map: plate });
  const box = new T.BoxGeometry();
  const assembly = new T.Group();
  scene.add(assembly);

  function panel(
    group: T.Group,
    left: number,
    y: number,
    right: number,
    base: number,
    mat = frame,
  ) {
    const geo = new T.PlaneGeometry(right - left, base - y);
    const uv = geo.attributes.uv;
    for (let i = 0; i < 4; i++)
      uv.setXY(
        i,
        (uv.getX(i) ? right : left) / w,
        1 - (uv.getY(i) ? y : base) / h,
      );
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set((left + right) / 2 - half, h / 2 - (y + base) / 2, 0);
    group.add(mesh);
  }
  function solid(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    mat: T.Material,
  ) {
    const m = new T.Mesh(box, mat);
    m.scale.set(a, b, c);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  panel(assembly, 0, 0, w, top);
  panel(assembly, 0, top, jamb, bottom);
  panel(assembly, w - jamb, top, w, bottom);
  const mid = (h - top - bottom) / 2,
    span = bottom - top;
  const lining = new T.MeshStandardMaterial({
    color: 0x151416,
    roughness: 0.39,
    metalness: 0.86,
  });
  const stripLight = new T.MeshBasicMaterial({ color: 0xffda9e });
  solid(assembly, 0, h / 2 - top + 9, -86, w, 18, 170, lining);
  for (const z of [-110, -119, -144, -162]) {
    solid(
      assembly,
      0,
      h / 2 - top,
      z,
      opening * 2,
      4,
      5,
      z === -144 ? stripLight : gasket,
    );
  }
  const drives = makeDrives();
  const doors: T.Group[] = [],
    assemblies: T.Group[] = [];

  // Soft emission from the two vertical light channels.
  const glow = new T.ShaderMaterial({
    uniforms: { power: { value: 0 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform float power;
      void main(){ vec2 p=abs(v-.5);
        float g=exp(-p.x*14.)*(1.-smoothstep(.41,.5,p.y));
        gl_FragColor=vec4(1.,.48,.12,g*power);
      }`,
  });
  for (const s of [-1, 1]) {
    const group = new T.Group();
    doors.push(group);
    assembly.add(group);
    // Set the slab behind the jamb. Scale to maintain exact projected edges.
    group.scale.setScalar(1 + 24 / D);
    group.position.z = -24;
    panel(
      group,
      s < 0 ? jamb - 2 : half,
      top - 2,
      s < 0 ? half : w - jamb + 2,
      bottom + 2,
      leaf,
    );
    solid(group, (s * opening) / 2, mid, -40, opening, span, 79, metal);
    solid(group, s * 3, mid, -40, 7, span, 54, gasket);
    for (let n = 0; n < 5; n++)
      solid(
        group,
        0,
        mid + (n - 2) * span * 0.19,
        -37,
        9,
        span * 0.12,
        14,
        gasket,
      );
    solid(assembly, s * (opening + 5), mid, -91, 9, span, 180, lining);
    for (const z of [-110, -119, -144, -162]) {
      solid(
        assembly,
        s * opening,
        mid,
        z,
        4,
        span,
        5,
        z === -144 ? stripLight : gasket,
      );
    }
    for (const sign of [-1, 1]) {
      solid(
        assembly,
        s * opening,
        mid + sign * span * 0.32,
        -135,
        5,
        12,
        72,
        metal,
      );
    }

    const drive = new T.Group();
    drive.position.set(s * (half - hub), h / 2 - axis, 3);
    drive.scale.setScalar(tall ? 0.63 : 0.92);
    assembly.add(drive);
    assemblies.push(drive);
    drives.drive(drive, s);
    const led = new T.Mesh(new T.PlaneGeometry(160, span), glow);
    led.position.set(s * (half - strip), mid, 1);
    assembly.add(led);
  }
  const floorMaterial = new T.ShaderMaterial({
    uniforms: {
      plate: { value: plate },
      reflection: { value: reflection },
      lens: { value: new T.Vector3(w, h, D) },
      gap: { value: 0 },
      flood: { value: 0 },
    },
    vertexShader: `varying vec3 world;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader: floorFragment,
  });
  const floor = new T.Mesh(new T.PlaneGeometry(w * 2, D + 180), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, h / 2 - bottom, (D - 180) / 2);
  assembly.add(floor);

  let pixelRatio = Math.min(devicePixelRatio, 1.75);
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const correction = (height / width) * (w / h);
    for (const drive of assemblies) drive.scale.y = drive.scale.x / correction;
    renderer.setPixelRatio(
      Math.min(pixelRatio, Math.sqrt(2600000 / (width * height))),
    );
    renderer.setSize(width, height, false);
  }
  function render(ms: number) {
    const power = smooth(0, 350, ms);
    const pressure = smooth(240, 1040, ms);
    const release = smooth(480, 1170, ms);
    const travel = smooth(1140, 3300, ms);
    const dolly = smooth(1750, 4360, ms);
    const thud = Math.sin(ms * 0.069) * Math.exp(-Math.abs(ms - 1120) / 85);
    const move = opening * travel * 1.05;
    for (let i = 0; i < 2; i++) doors[i].position.x = move * (i ? 1 : -1);
    drives.update(pressure * 1.75 + travel * 6.6, release, pressure, power);
    glow.uniforms.power.value = power * (0.95 + 0.12 * Math.sin(ms * 0.011));
    rim.intensity = power * 105000 + 150000 * travel;
    leaf.color.setScalar(1 - 0.23 * pressure + 0.18 * travel);
    floorMaterial.uniforms.gap.value = move;
    floorMaterial.uniforms.flood.value = smooth(1130, 1820, ms);
    camera.position.set(
      0,
      thud * 1.15,
      D * (1 - 0.045 * pressure - 0.76 * dolly),
    );
    renderer.render(scene, camera);
  }
  return {
    render,
    resize,
    reduceResolution() {
      if (pixelRatio > 0.85) {
        pixelRatio = 0.85;
        resize();
      }
    },
    dispose() {
      const materials = new Set<T.Material>(),
        geometries = new Set<T.BufferGeometry>();
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          geometries.add(obj.geometry);
          materials.add(obj.material);
        }
      });
      materials.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
      environment.dispose();
      plate.dispose();
      reflection.dispose();
      renderer.dispose();
    },
  };
}
