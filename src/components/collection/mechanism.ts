import * as T from "three";

const tau = 2 * Math.PI;

// Pitch radii have a 2:1 ratio. Leave clearance between the roots and tips.
function gearBlank(radius: number, teeth: number) {
  const shape = new T.Shape();
  for (let i = 0; i < teeth; i++) {
    for (const [offset, dr] of [
      [0, -4],
      [0.19, -4],
      [0.31, 3],
      [0.62, 3],
      [0.74, -4],
    ]) {
      const angle = (tau * (i + offset)) / teeth;
      const x = (radius + dr) * Math.cos(angle),
        y = (radius + dr) * Math.sin(angle);
      if (i || offset) shape.lineTo(x, y);
      else shape.moveTo(x, y);
    }
  }
  shape.closePath();
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    const hole = new T.Path();
    hole.absarc(
      Math.cos(a) * radius * 0.68,
      Math.sin(a) * radius * 0.68,
      radius * 0.122,
      0,
      tau,
      true,
    );
    shape.holes.push(hole);
  }
  return new T.ExtrudeGeometry(shape, {
    depth: 7,
    bevelSize: 0.55,
    bevelThickness: 0.7,
    bevelSegments: 2,
    curveSegments: 8,
  });
}

export function makeDrives() {
  const steel = new T.MeshStandardMaterial({
    color: 0x978e85,
    metalness: 0.94,
    roughness: 0.22,
  });
  const collar = new T.MeshStandardMaterial({
    color: 0x59524d,
    metalness: 0.91,
    roughness: 0.24,
  });
  const black = new T.MeshStandardMaterial({
    color: 0x171516,
    metalness: 0.45,
    roughness: 0.47,
  });
  const chrome = new T.MeshStandardMaterial({
    color: 0xd2c9bd,
    metalness: 0.97,
    roughness: 0.14,
  });
  // Directional brushing and radial tooling on the rotating faces.
  steel.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 localPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlocalPoint=position;",
      );
    shader.fragmentShader =
      "varying vec3 localPoint;\n" +
      shader.fragmentShader.replace(
        "#include <normal_fragment_begin>",
        `#include <normal_fragment_begin>
       float theta=atan(localPoint.y,localPoint.x);
       float radius=length(localPoint.xy);
       float scratch=sin(6.*radius)*.012;
       float sheen=.53+.22*cos(2.*theta-.83)+.095*cos(6.*theta)+scratch;
       diffuseColor.rgb*=sheen;
       normal=normalize(normal+vec3(cos(theta),sin(theta),0.)*(.14+scratch));`,
      );
  };
  const lamp = new T.MeshBasicMaterial({ color: 0xdb751d });
  const big = gearBlank(53, 30),
    small = gearBlank(26.5, 15);
  const box = new T.BoxGeometry();
  const rod = new T.CylinderGeometry(1, 1, 1, 32);
  const disk = rod.clone().rotateX(Math.PI / 2);
  const screw = new T.CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2);
  const updates: ((
    rotation: number,
    release: number,
    pressure: number,
  ) => void)[] = [];

  function drive(parent: T.Group, side: number) {
    function part(
      group: T.Object3D,
      geometry: T.BufferGeometry,
      material: T.Material,
      x: number,
      y: number,
      z: number,
      w = 1,
      h = 1,
      d = 1,
    ) {
      const m = new T.Mesh(geometry, material);
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      group.add(m);
      return m;
    }
    const pistons: T.Group[] = [],
      bolts: T.Group[] = [];
    for (const sign of [-1, 1]) {
      const piston = new T.Group();
      piston.position.y = sign * 110;
      parent.add(piston);
      pistons.push(piston);
      part(parent, rod, chrome, 0, sign * 112, 1, 11, 118, 11);
      part(parent, rod, collar, 0, sign * 174, 1, 16, 12, 16);
      part(parent, rod, steel, 0, sign * 181, 1, 17, 3, 17);
      part(piston, rod, collar, 0, 0, 1, 20, 56, 20);
      for (const end of [-1, 1]) {
        part(piston, rod, steel, 0, end * 23, 1, 22, 8, 22);
        part(piston, rod, black, 0, end * 16, 1, 21, 3, 21);
      }

      const bolt = new T.Group();
      parent.add(bolt);
      bolt.position.set(-side * 97, sign * 43, 6);
      bolts.push(bolt);
      part(bolt, rod, chrome, 0, 0, 0, 9, 98, 9).rotation.z = Math.PI / 2;
      part(bolt, rod, collar, -side * 42, 0, 0, 10, 9, 10).rotation.z =
        Math.PI / 2;
      part(parent, box, black, -side * 69, sign * 43, 13, 51, 29, 14);
      part(parent, box, collar, -side * 69, sign * 43, 21, 47, 24, 4);
      for (const offset of [-16, 16])
        part(parent, screw, steel, -side * 69 + offset, sign * 43, 24, 4, 4, 3);
      part(parent, box, lamp, -side * 69, sign * 43, 24, 11, 2, 1);
    }

    function wheel(radius: number, x: number, geometry: T.BufferGeometry) {
      const hub = new T.Group();
      parent.add(hub);
      hub.position.set(x, 0, 25);
      part(hub, disk, black, 0, 0, -5, radius + 4, radius + 4, 6);
      part(hub, geometry, steel, 0, 0, 0);
      part(hub, disk, black, 0, 0, 8, radius * 0.5, radius * 0.5, 4);
      part(hub, disk, chrome, 0, 0, 10, radius * 0.46, radius * 0.46, 5);
      part(hub, disk, collar, 0, 0, 13, radius * 0.405, radius * 0.405, 3);
      part(hub, screw, steel, 0, 0, 16, radius * 0.23, radius * 0.23, 6);
      part(hub, screw, black, 0, 0, 19, radius * 0.12, radius * 0.12, 2);
      part(hub, box, lamp, 0, radius * 0.34, 15, 2, radius * 0.115, 1);
      return hub;
    }
    const main = wheel(53, 0, big);
    const pinion = wheel(26.5, -side * 79.5, small);
    updates.push((turn, release, pressure) => {
      main.rotation.z = side * turn;
      pinion.rotation.z = -2 * side * turn + (side < 0 ? 0.2 : 0);
      pistons.forEach(
        (p, i) => (p.position.y = (i ? 1 : -1) * (110 + pressure * 39)),
      );
      bolts.forEach((b) => (b.position.x = -side * (97 - release * 53)));
    });
  }
  return {
    drive,
    update(turn: number, release: number, pressure: number, power: number) {
      lamp.color.setRGB(0.9 + power, 0.22 + power * 0.48, 0.018 + power * 0.22);
      updates.forEach((fn) => fn(turn, release, pressure));
    },
  };
}
