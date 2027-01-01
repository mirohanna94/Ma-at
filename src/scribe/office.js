// The room that the scribe works in: a floor of alabaster, a reed mat, the wall with its shelves of scrolls, jars, and what a scribe keeps
// at hand.
import * as THREE from "three";
import { SCRIBES_DOOR } from "../map/palace-spot.js";

const PLASTER = "#c9a878";
const FLOOR = 0;
export const STEP = 0.108; // how long a step on the table is in the court
const CEILING = 8.2;
const MURAL = { foot: 1.9, high: 4 }; // the old painting over the shelves
const SLABS = 5.4; // how much of the floor one picture covers

// Plaster, earth and matting are drawn: a picture of how light each point is, and how far it stands out.
function drawn(size, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d"), size);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
const speckled = (ctx, size, base, spots, wide) => {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < spots; i++) {
    const [x, y, r] = [Math.random() * size, Math.random() * size, Math.random() * wide + 0.5];
    ctx.fillStyle = Math.random() < 0.5 ? "#00000012" : "#ffffff12";
    for (const [dx, dy] of [
      [0, 0],
      [size, 0],
      [0, size],
      [-size, 0],
      [0, -size],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, r * 1.8, r, 0.2, 0, 7);
      ctx.fill();
    }
  }
};
const matting = () =>
  drawn(256, (ctx, size) => {
    ctx.fillStyle = "#8d7443";
    ctx.fillRect(0, 0, size, size);
    for (let row = 0; row < 16; row++) {
      for (let column = 0; column < 8; column++) {
        ctx.fillStyle = `hsl(40 ${34 + Math.random() * 10}% ${38 + Math.random() * 14}%)`;
        ctx.beginPath();
        ctx.roundRect(column * 32 + (row % 2) * 16 - 15, row * 16 + 1.5, 29, 13, 5);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(column * 32 + (row % 2) * 16 - 15 + size, row * 16 + 1.5, 29, 13, 5);
        ctx.fill();
      }
    }
  });

// Turned pots, from [radius, height] pairs.
const turned = (points, look) => {
  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(
      points.map(([x, y]) => new THREE.Vector2(x, y)),
      40,
    ),
    look,
  );
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};

export class Office {
  constructor({ stone, shine, paper, palette, mural }) {
    this.mural = mural;
    this.group = new THREE.Group();
    this.stone = new THREE.MeshStandardMaterial({
      map: stone,
      color: "#b5a796",
      roughness: 0.4,
      envMap: shine,
      envMapIntensity: 0.3,
    });
    this.paper = new THREE.MeshStandardMaterial({ map: paper, color: "#d9bd86", roughness: 0.92 });
    this.end = new THREE.MeshStandardMaterial({ color: "#6f4a22", roughness: 1 });
    this.clay = new THREE.MeshStandardMaterial({
      color: "#a65f36",
      roughness: 0.88,
      side: THREE.DoubleSide,
      map: drawn(256, (ctx, size) => speckled(ctx, size, "#e9ded0", 700, 5)),
    });
    this.palette = palette;
    this.pot = this.makePot();
    this.tools = new THREE.Group();
    this.doorway = this.makeDoorway();
  }
  // The thickness of the wall that you walk through on the way in from the court, as wide and high as the door there.
  makeDoorway() {
    const doorway = new THREE.Group();
    const look = new THREE.MeshStandardMaterial({ color: "#c79f69", roughness: 1 });
    const [wide, high, thick] = [
      SCRIBES_DOOR.halfWidth / STEP,
      SCRIBES_DOOR.height / STEP,
      SCRIBES_DOOR.thick / STEP,
    ];
    const slab = (x, y, across, up) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(across, up, thick), look);
      mesh.position.set(x, y, -thick / 2);
      doorway.add(mesh);
    };
    slab(-wide - 0.5, high / 2, 1, high);
    slab(wide + 0.5, high / 2, 1, high);
    slab(0, high + 0.5, wide * 2 + 2, 1);
    return doorway;
  }
  roll(long, thick) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(thick, thick, long, 20), [
      this.paper,
      this.end,
      this.end,
    ]);
    mesh.receiveShadow = true;
    return mesh;
  }
  // A tall jar with scrolls standing in it.
  jar(size) {
    const jar = new THREE.Group();
    jar.add(
      turned(
        [
          [0, 0],
          [0.24, 0.02],
          [0.36, 0.3],
          [0.42, 0.7],
          [0.38, 1.05],
          [0.3, 1.25],
          [0.34, 1.34],
          [0.3, 1.34],
          [0.26, 1.24],
          [0.34, 1.0],
          [0.36, 0.6],
        ],
        this.clay,
      ),
    );
    for (let i = 0; i < 6; i++) {
      const roll = this.roll(1.5, 0.05 + (i % 3) * 0.013);
      const turn = i * 1.05 + 0.3;
      roll.position.set(Math.cos(turn) * 0.13, 1.12 + (i % 2) * 0.12, Math.sin(turn) * 0.13);
      roll.rotation.set(Math.sin(turn) * 0.16, 0, -Math.cos(turn) * 0.16);
      jar.add(roll);
    }
    jar.scale.setScalar(size);
    return jar;
  }
  // A small bowl of water for the ink.
  makePot() {
    const pot = new THREE.Group();
    pot.add(
      turned(
        [
          [0, 0],
          [0.11, 0.005],
          [0.17, 0.06],
          [0.19, 0.13],
          [0.175, 0.13],
          [0.15, 0.06],
          [0, 0.045],
        ],
        this.clay,
      ),
    );
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(0.165, 32).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: "#2a1c12", roughness: 0.08 }),
    );
    water.position.y = 0.09;
    pot.add(water);
    return pot;
  }

  // Lays it all out round the scrolls, which cover [left, top, wide, deep] of the floor. The scribe sits at `seat`.
  lay([left, top, wide, deep], seat, paletteLong) {
    this.group.clear();
    const [middle, back] = [left + wide / 2, top - 0.75];
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 20).rotateX(-Math.PI / 2), this.stone);
    floor.position.set(middle, FLOOR - 0.004, back + 9.5);
    this.stone.map.repeat.set(26 / SLABS, 20 / SLABS);
    floor.receiveShadow = true;
    const woven = matting();
    woven.repeat.set(7, 5);
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.05, 3),
      new THREE.MeshStandardMaterial({ map: woven, bumpMap: woven, bumpScale: 3, roughness: 1 }),
    );
    mat.position.set(seat.x, FLOOR + 0.02, seat.z - 0.35);
    mat.receiveShadow = mat.castShadow = true;
    this.group.add(floor, mat);

    // The wall, with low openings that hold scrolls. A painted band runs over them.
    const plaster = drawn(512, (ctx, size) => speckled(ctx, size, "#ffffff", 900, 7));
    plaster.repeat.set(0.35, 0.35);
    const wall = new THREE.Shape(
      [
        [-13, FLOOR],
        [13, FLOOR],
        [13, CEILING],
        [-13, CEILING],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    );
    const [holeWide, holeLow, holeHigh] = [1.9, 0.28, 1.35];
    const holes = [-5, -2.5, 0, 2.5, 5];
    for (const x of holes) {
      wall.holes.push(
        new THREE.Path(
          [
            [-1, holeLow],
            [-1, holeHigh],
            [1, holeHigh],
            [1, holeLow],
          ].map(([side, y]) => new THREE.Vector2(x + (side * holeWide) / 2, y)),
        ),
      );
    }
    const face = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wall, {
        depth: 0.7,
        bevelEnabled: true,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        bevelSegments: 2,
      }),
      new THREE.MeshStandardMaterial({ map: plaster, color: PLASTER, roughness: 1 }),
    );
    face.position.set(middle, 0, back - 0.7);
    face.receiveShadow = true;
    const behind = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 7),
      new THREE.MeshStandardMaterial({ color: "#6d5236", roughness: 1 }),
    );
    behind.position.set(middle, 1, back - 0.68);
    this.group.add(face, behind);
    for (const [y, high, colour] of [
      [0.44, 0.05, "#2f6673"],
      [0.36, 0.07, "#c69a3a"],
      [0.27, 0.05, "#8c3420"],
      [MURAL.foot - 0.09, 0.1, "#2f6673"],
      [MURAL.foot - 0.2, 0.09, "#8c3420"],
      [MURAL.foot + MURAL.high + 0.09, 0.1, "#2f6673"],
      [MURAL.foot + MURAL.high + 0.2, 0.09, "#c69a3a"],
    ]) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(26, high),
        new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }),
      );
      stripe.position.set(middle, y, back + 0.022);
      stripe.receiveShadow = true;
      this.group.add(stripe);
    }
    // The ceiling and the two ends of the room, which you only see on the way in. They have no back, so they never hide the scrolls.
    const inside = new THREE.MeshStandardMaterial({ color: "#8a6a45", roughness: 1 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(26, 20).rotateX(Math.PI / 2), inside);
    ceiling.position.set(middle, CEILING, back + 9.5);
    this.group.add(ceiling, this.doorway);
    for (const side of [-1, 1]) {
      const end = new THREE.Mesh(new THREE.PlaneGeometry(20, CEILING).rotateY((-side * Math.PI) / 2), inside);
      end.position.set(middle + side * 13, CEILING / 2, back + 9.5);
      this.group.add(end);
    }
    // As many times along the wall as it fits, with one in the middle.
    const times = (26 * 577) / (2424 * MURAL.high);
    this.mural.repeat.set(times, 1);
    this.mural.offset.x = 0.5 - times / 2;
    const mural = new THREE.Mesh(
      new THREE.PlaneGeometry(26, MURAL.high),
      new THREE.MeshBasicMaterial({ map: this.mural, color: "#c4ad8c" }),
    );
    mural.position.set(middle, MURAL.foot + MURAL.high / 2, back + 0.024);
    this.group.add(mural);
    let seed = 3;
    const some = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const x of holes) {
      // Lying on their sides with an end to the room, heaped as they were put away.
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 7 - row; i++) {
          if (some() < 0.12 + row * 0.22) {
            continue;
          }
          const size = 0.1 + some() * 0.025;
          const roll = this.roll(0.75, size);
          roll.rotation.set(Math.PI / 2, 0, (some() - 0.5) * 0.12);
          roll.position.set(
            middle + x - 0.78 + i * 0.255 + row * 0.127,
            holeLow + 0.13 + row * 0.215,
            back - 0.42 + some() * 0.18,
          );
          this.group.add(roll);
        }
      }
    }
    for (const [x, z, size] of [
      [left - 0.75, top - 0.3, 1.1],
      [left + wide + 0.75, top - 0.3, 1.15],
      [left - 1.6, top + 0.1, 0.9],
      [left + wide + 1.6, top + 0.1, 0.95],
    ]) {
      const jar = this.jar(size);
      jar.position.set(x, FLOOR, z);
      this.group.add(jar);
    }

    // The scribe's palette, and water for the ink.
    const long = paletteLong;
    const side = new THREE.MeshStandardMaterial({ color: "#6b4a2a", roughness: 0.7 });
    const face2 = new THREE.MeshStandardMaterial({ map: this.palette, roughness: 0.6, alphaTest: 0.5 });
    const palette = new THREE.Mesh(
      new THREE.PlaneGeometry(long, (long * 143) / 900).rotateX(-Math.PI / 2),
      face2,
    );
    const under = new THREE.Mesh(new THREE.BoxGeometry(long * 0.965, 0.034, long * 0.118), side);
    under.position.y = -0.018;
    under.castShadow = true;
    palette.add(under);
    palette.position.y = 0.036;
    palette.rotation.y = 0.06;
    palette.receiveShadow = true;
    this.pot.position.set(long / 2 + 0.24, 0, -0.04);
    this.pot.scale.setScalar(long / 1.05);
    this.tools.clear();
    this.tools.add(palette, this.pot);
    this.group.add(this.tools);
  }
}
