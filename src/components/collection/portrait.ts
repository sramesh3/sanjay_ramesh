import * as T from "three";

// A hand-modelled, stylized likeness from the public portrait. Dimensions in
// millimetres, +Z forward. The unseen profile and lower body are art direction.
type Point = [number, number, number];
type Ring = [y: number, width: number, depth: number, z?: number, x?: number];
const { sin, cos, PI, exp } = Math;
const skin = 0xcf8259,
  lip = 0xa95042,
  dark = 0x211315,
  hair = 0x191318,
  polo = 0x1e1d26,
  trim = 0xece8e1,
  pant = 0x373941;
const vec = (p: Point) => new T.Vector3(...p);
function fabric() {
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.76,
    side: T.DoubleSide,
  });
  // Soft reflected fill for the unlit sides of the face and knitted shirt.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.22;",
    );
  };
  return mat;
}

// Batch all surfaces sharing a joint into one indexed mesh, with vertex tint
// for fine shading, collar piping and seams. No texture or photo downloads.
class Sculpt {
  xyz: number[] = [];
  rgb: number[] = [];
  faces: number[] = [];
  patch(
    n: number,
    m: number,
    color: number,
    point: (u: number, v: number, c: T.Color) => Point,
    wrap = false,
  ) {
    const start = this.xyz.length / 3,
      stride = wrap ? n : n + 1;
    const base = new T.Color(color);
    for (let j = 0; j <= m; j++)
      for (let i = 0; i < stride; i++) {
        const c = base.clone();
        this.xyz.push(...point(i / n, j / m, c));
        this.rgb.push(c.r, c.g, c.b);
        if (j < m && i < n) {
          const a = start + j * stride + i,
            b = start + j * stride + ((i + 1) % stride);
          this.faces.push(a, b, a + stride, b, b + stride, a + stride);
        }
      }
  }
  loft(color: number, rings: Ring[], n = 24, power = 1) {
    const f = (a: number) => Math.sign(a) * Math.pow(Math.abs(a), power);
    this.patch(
      n,
      rings.length - 1,
      color,
      (u, v) => {
        const [y, w, d, z = 0, x = 0] =
          rings[Math.round(v * (rings.length - 1))];
        return [x + w * f(sin(2 * PI * u)), y, z + d * f(cos(2 * PI * u))];
      },
      true,
    );
  }
  oval(color: number, [x, y, z]: Point, [w, h, d]: Point, tilt = 0, n = 14) {
    this.patch(
      n,
      Math.round(n * 0.6),
      color,
      (u, v) => {
        const a = (v - 0.5) * PI,
          dx = w * sin(2 * PI * u) * cos(a),
          dy = h * sin(a);
        return [
          x + dx * cos(tilt) - dy * sin(tilt),
          y + dx * sin(tilt) + dy * cos(tilt),
          z + d * cos(2 * PI * u) * cos(a),
        ];
      },
      true,
    );
  }
  strand(
    color: number,
    points: Point[],
    width: number,
    tip = width,
    n = 6,
    steps = 10,
  ) {
    const curve = new T.CatmullRomCurve3(points.map(vec));
    const frames = curve.computeFrenetFrames(steps, false);
    const samples = curve.getSpacedPoints(steps);
    this.patch(
      n,
      steps,
      color,
      (u, v, c) => {
        const i = Math.round(v * steps),
          r = width + (tip - width) * v * v;
        const p = samples[i]
          .clone()
          .addScaledVector(frames.normals[i], r * cos(u * 2 * PI))
          .addScaledVector(frames.binormals[i], r * sin(u * 2 * PI));
        if (tip < width) c.multiplyScalar(0.76 + 0.24 * sin(v * PI));
        return [p.x, p.y, p.z];
      },
      true,
    );
  }
  finish(parent: T.Object3D, material: T.Material, x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(this.rgb, 3));
    g.setIndex(this.faces);
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
}

// Continuous cheek, socket, chin and nose contours. Detail surfaces sample
// this same function so the smile and eyelids follow the cheek curvature.
function features(x: number, y: number) {
  const a = Math.abs(x);
  const hill = (cx: number, cy: number, w: number, h: number) =>
    exp(-(((a - cx) / w) ** 2 + ((y - cy) / h) ** 2));
  return (
    4 * hill(44, 90, 22, 18) -
    6 * hill(33, 119, 21, 11) +
    4 * hill(34, 136, 28, 10) +
    8 * hill(0, 106, 10, 30) +
    16 * hill(0, 86, 11, 11) +
    7 * hill(13, 80, 8, 6) +
    4 * hill(0, 52, 33, 15) +
    5 * hill(0, 16, 23, 12)
  );
}
function widthAt(y: number) {
  return (
    81 *
    Math.sqrt(
      Math.max(0, 1 - Math.pow(Math.abs((y - 110) / 110), y < 110 ? 2.45 : 2)),
    )
  );
}
function front(x: number, y: number) {
  return (
    94 *
      Math.sqrt(Math.max(0, 1 - ((y - 110) / 110) ** 2)) *
      Math.pow(Math.max(0, 1 - (x / (widthAt(y) || 1)) ** 2), 0.36) +
    features(x, y)
  );
}
function face(parent: T.Object3D, mat: T.Material) {
  const head = new Sculpt(),
    eyes = new Sculpt(),
    locks = new Sculpt();
  head.patch(
    88,
    66,
    skin,
    (u, v, c) => {
      const angle = 2 * PI * u,
        y = 220 * v,
        x = widthAt(y) * sin(angle);
      if (cos(angle) < 0)
        return [
          x,
          y,
          100 * cos(angle) * sin(v * PI) ** 0.58 - 14 * sin(v * PI),
        ];
      const socket = exp(
        -(((Math.abs(x) - 32) / 23) ** 2 + ((y - 119) / 13) ** 2),
      );
      c.multiplyScalar(
        1 - 0.32 * socket - 0.21 * exp(-(((y - 72) / 6) ** 2 + (x / 17) ** 2)),
      );
      return [x, y, v === 0 || v === 1 ? 0 : front(x, y)];
    },
    true,
  );
  for (const s of [-1, 1]) {
    head.oval(skin, [s * 78, 91, 0], [13, 26, 13], -s * 0.21);
    head.oval(0x8d4733, [s * 82, 93, 10], [6, 16, 4], -s * 0.2);
    head.oval(0x57261d, [s * 12, 78, front(12, 78)], [4, 1.6, 1.6], s * 0.2);
    const eye = (t: number, v: number, z: number): Point => {
      const x = 33 * s + t * 17,
        y = 118 + 1.8 * s * t + (v * 11 - 4.2) * (1 - t * t);
      return [x, y - 118, front(x, y) + z + 3.2 * (1 - t * t)];
    };
    eyes.patch(28, 10, 0xffeee1, (u, v, c) => {
      const t = u * 2 - 1,
        p = eye(t, v, 1);
      const d = Math.hypot(t * 17, p[1] - 1.6);
      if (d < 7.3) c.setHex(d < 4.7 || d > 6.2 ? 0x100b10 : 0x482921);
      if (v > 0.75) c.multiplyScalar(0.73);
      return p;
    });
    eyes.oval(
      0xfffaf6,
      [s * 33 - 2, 3, eye(-0.12, 0.7, 2)[2]],
      [1.2, 1.3, 1.1],
      0,
      8,
    );
    for (const v of [0, 1])
      eyes.strand(
        v ? dark : 0x914931,
        [-1, -0.5, 0, 0.5, 1].map((t) => eye(t, v, 1.4)),
        v ? 1.45 : 0.75,
        0.35,
      );
    head.strand(
      0x2e1c19,
      [14, 25, 37, 48, 56].map((a, i) => {
        const y = [136, 139, 142, 140, 136][i];
        return [s * a, y, front(a, y) + 1];
      }),
      3,
      0.4,
    );
  }
  const smile = (u: number, v: number): Point => {
    const t = 2 * u - 1,
      x = t * 34,
      y = 49 + 6 * t * t + (v - 0.5) * 12 * (1 - t * t);
    return [x, y, front(x, y) + 1.4];
  };
  head.patch(32, 8, 0x411d20, (u, v, c) => {
    if (Math.abs(u - 0.5) < 0.375 && v > 0.18) c.setHex(0xfff3db);
    return smile(u, v);
  });
  for (const v of [0, 1]) {
    head.strand(
      lip,
      [0, 0.15, 0.32, 0.45, 0.5, 0.55, 0.68, 0.85, 1].map((u) => smile(u, v)),
      v ? 1.9 : 2.8,
      1,
    );
  }
  head.finish(parent, mat);
  const lids = eyes.finish(parent, mat, 0, 118);

  // Side part, layered waves over the brow and shorter lengths at the nape.
  locks.patch(
    48,
    18,
    hair,
    (u, v, c) => {
      const a = 2 * PI * u,
        base = 1.7 - 0.72 * cos(a) + 0.13 * sin(3 * a),
        p = base * (1 - v);
      const r = 1 + 0.026 * sin(14 * a + 4 * v);
      c.multiplyScalar(0.85 + 0.25 * cos(18 * a + 5 * v));
      return [
        91 * sin(a) * sin(p) * r,
        127 + 105 * cos(p),
        -9 + 109 * cos(a) * sin(p) * r,
      ];
    },
    true,
  );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const z = 69 - i * 14;
      locks.strand(
        i % 3 ? hair : 0x271c20,
        [
          [15, 219, z * 0.54],
          [s * 52, 205, z],
          [s * 84, 165, z + 7],
          [s * 88, 130, z + 4],
          [s * 74, 93 + z * 0.3, z - 11],
        ],
        13,
        1,
        7,
      );
    }
    for (let i = 0; i < 9; i++) {
      const k = i * 3 + 3 * sin(i * 4);
      locks.strand(
        i % 3 === 0 ? 0x281d20 : hair,
        [
          [15, 212, 39 - k],
          [s * (22 + k), 211 - k * 0.5, 70],
          [s * (45 + k), 183, 91 - k],
          [s * (59 + k), 161, 81 - k],
          [s * (58 + k), 151 - k * 0.6 + 5 * sin(i * 6.8), 73 - k],
        ],
        11,
        0.4,
        8,
      );
    }
  }
  for (let i = 0; i < 9; i++) {
    const k = i * 3 + 3 * cos(i * 1.7);
    locks.strand(
      i % 2 ? hair : 0x2d2020,
      [
        [13 + k, 200, 55],
        [6 + k, 185, 88],
        [-19 + k, 164, 103],
        [-42 + k, 152 + k * 0.45 + 4 * sin(i * 1.9), 98],
        [-52 + k, 160 + k * 0.3, 89],
      ],
      6,
      0.35,
      7,
    );
  }
  for (let i = 0; i < 12; i++) {
    const k = i * 2.3;
    locks.strand(
      i % 2 ? 0x2b2020 : hair,
      [
        [8 + k, 203, 50],
        [-12 + k, 212, 76],
        [-43 + k, 198, 86],
        [-53 + k, 176, 91],
        [-69 + k, 163 + 6 * sin(k), 75],
      ],
      9,
      0.35,
      7,
    );
  }
  for (let i = 0; i < 7; i++) {
    const k = i * 3;
    locks.strand(
      i % 2 ? 0x302226 : hair,
      [
        [-5 + k, 215, 33],
        [1 + k, 213, 75],
        [-26 + k, 190, 96],
        [-39 + k, 172, 100],
        [-35 + k, 155 + 3 * sin(k), 95],
      ],
      6,
      0.15,
    );
  }
  locks.finish(parent, mat);
  return lids;
}

function torso(parent: T.Group, mat: T.Material) {
  const shirt = new Sculpt();
  shirt.loft(
    polo,
    [
      [890, 149, 111],
      [892, 171, 123],
      [925, 172, 124],
      [938, 167, 119],
      [955, 166, 109],
      [974, 160, 105],
      [1020, 158, 103],
      [1150, 172, 112],
      [1290, 199, 122],
      [1360, 211, 120],
      [1418, 203, 105],
      [1448, 172, 96],
      [1488, 74, 59, -14],
      [1489, 1, 1],
    ],
    36,
  );
  shirt.loft(skin, [
    [1440, 73, 92],
    [1492, 69, 81],
    [1515, 64, 68],
    [1575, 56, 57],
    [1610, 59, 59],
  ]);
  // Knit placket, V opening and fine chain.
  shirt.patch(16, 14, skin, (u, v) => {
    const x = (2 * u - 1) * (2 + 44 * v);
    return [x, 1358 + 114 * v, 128 - 39 * v * v - x * x * 0.002];
  });
  for (const s of [-1, 1]) {
    shirt.strand(
      0xe1a346,
      [
        [s * 53, 1495, 48],
        [s * 38, 1445, 106],
        [s * 23, 1408, 124],
        [0, 1381, 129],
      ],
      2.2,
    );
    shirt.strand(
      s === 1 ? trim : polo,
      [
        [s * 65, 1460, 85],
        [s * 37, 1422, 116],
        [0, 1354, 131],
        [0, 1302, 127],
      ],
      s === 1 ? 3 : 6,
    );
    for (const f of [82, 100, 118, 136]) {
      shirt.strand(
        0x292733,
        [
          [s * f, 1440, 91 - f * 0.11],
          [s * (f - 9), 1352, 124 - (f * f) / 620],
          [s * (f - 17), 1260, 125 - (f * f) / 586],
          [s * (f - 24), 1110, 105 - (f * f) / 600],
        ],
        2,
        1,
      );
    }
    const collar: Point[] = [
      [s * 19, 1394, 126],
      [s * 114, 1408, 92],
      [s * 77, 1500, 31],
      [s * 36, 1499, 77],
    ];
    shirt.patch(9, 10, polo, (u, v) => {
      const p = vec(collar[0])
        .lerp(vec(collar[1]), u)
        .lerp(vec(collar[3]).lerp(vec(collar[2]), u), v);
      p.z += 13 * sin(PI * u);
      return p.toArray();
    });
    shirt.strand(trim, [collar[1], [s * 102, 1463, 76], collar[2]], 2.7);
    shirt.oval(0x403f44, [-11, 1325 + s * 25, 126], [5, 5, 3]);
  }
  shirt.finish(parent, mat);
}

function limb(side: number, parent: T.Group, mat: T.Material) {
  const upper = new Sculpt(),
    lower = new Sculpt();
  upper.loft(skin, [
    [-283, 36, 39],
    [-254, 43, 44],
    [-201, 47, 52],
    [-128, 56, 62],
    [-99, 52, 57],
  ]);
  upper.loft(polo, [
    [-198, 57, 64],
    [-171, 61, 69],
    [-96, 67, 79],
    [-25, 66, 86],
    [9, 54, 70],
    [26, 37, 51],
    [36, 1, 3],
  ]);
  upper.loft(trim, [
    [-202, 57, 64],
    [-195, 58, 65],
  ]);
  upper.oval(skin, [0, -274, 0], [41, 41, 43]);
  const shoulder = upper.finish(parent, mat, side * 201, 1407, 0);
  lower.loft(skin, [
    [-270, 25, 22],
    [-237, 29, 28],
    [-161, 36, 35],
    [-84, 45, 43],
    [-32, 41, 42],
    [0, 42, 43],
    [17, 34, 32],
  ]);
  lower.oval(skin, [0, -301, 0], [24, 56, 39]);
  for (let i = 0; i < 4; i++) {
    const z = i * 18 - 27;
    lower.strand(
      skin,
      [
        [1, -330, z],
        [0, -360, z],
        [-side * 10, -386 + (i === 0 ? 14 : 0), z],
        [-side * 22, -393 + (i === 0 ? 14 : 0), z],
      ],
      9,
      6,
    );
  }
  lower.strand(
    skin,
    [
      [0, -281, 23],
      [-side * 10, -307, 47],
      [-side * 21, -337, 49],
    ],
    13,
    8,
  );
  const elbow = lower.finish(shoulder, mat, 0, -274);
  return { shoulder, elbow };
}

export function portrait() {
  const model = new T.Group(),
    chest = new T.Group(),
    head = new T.Group();
  model.scale.setScalar(0.001);
  model.add(chest);
  chest.add(head);
  head.position.set(0, 1520, 19);
  head.scale.set(1.06, 1.07, 1.07);
  const mat = fabric(),
    legs = new Sculpt();

  for (const s of [-1, 1]) {
    const stance = s > 0 ? 54 : -30;
    const leg = new T.Group();
    leg.position.set(125 * s, 0, stance);
    leg.rotation.y = s * 0.18;
    model.add(leg);
    const shoe = new Sculpt();
    shoe.loft(
      trim,
      [
        [0, 48, 132, 40],
        [7, 54, 139, 40],
        [24, 54, 140, 40],
        [29, 51, 137, 40],
      ],
      24,
      0.66,
    );
    shoe.loft(
      0x1e1d21,
      [
        [26, 53, 137, 40],
        [54, 53, 131, 40],
        [66, 52, 118, 29],
        [93, 49, 86, 0],
        [117, 47, 68, -16],
        [120, 1, 1],
      ],
      24,
      0.72,
    );
    for (let i = 0; i < 4; i++)
      shoe.strand(
        0x696569,
        [
          [-32, 92 - i * 7, 48 + i * 12],
          [0, 99 - i * 6, 50 + i * 12],
          [32, 92 - i * 7, 48 + i * 12],
        ],
        2,
      );
    shoe.finish(leg, mat);
    legs.loft(pant, [
      [83, 51, 64, stance, s * 125],
      [105, 62, 69, stance, s * 125],
      [129, 57, 68, stance - 6, s * 125],
      [151, 59, 70, stance, s * 125],
      [303, 65, 77, stance - 9, s * 117],
      [421, 58, 65, stance, s * 107],
      [447, 66, 71, stance + 9, s * 104],
      [477, 65, 74, stance + 5, s * 104],
      [508, 69, 78, stance, s * 104],
      [645, 85, 96, stance * 0.65, s * 93],
      [753, 92, 105, 0, s * 85],
      [817, 89, 103, 0, s * 80],
      [899, 77, 97, 0, s * 74],
      [965, 75, 96, 0, s * 75],
    ]);
  }
  legs.finish(model, mat);
  torso(chest, mat);
  const left = limb(-1, chest, mat),
    right = limb(1, chest, mat);
  const eyes = face(head, mat);
  return { model, head, eyes, chest, left, right };
}
