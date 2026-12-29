// The room round the table: the boards of the table itself, the wall with its shelves of scrolls, jars, and what a scribe keeps at hand.
import * as THREE from "three";

const PLASTER = "#a98a63";
export const FLOOR = -1.25;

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
  constructor({ boards, bumps, paper, palette }) {
    this.group = new THREE.Group();
    this.boards = [boards, bumps];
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
  }
  roll(long, thick) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(thick, thick, long, 20), [
      this.paper,
      this.end,
      this.end,
    ]);
    mesh.castShadow = mesh.receiveShadow = true;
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

  // Lays it all out round a table that covers [left, top, wide, deep]. On a phone the boards run away from you.
  lay([left, top, wide, deep], upright, paletteLong) {
    this.group.clear();
    const [boards, bumps] = this.boards;
    const thick = 0.16;
    const shape = new THREE.BoxGeometry(wide, thick, deep, 1, 1, 1);
    if (upright) {
      const { uv } = shape.attributes;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getY(i), 1 - uv.getX(i));
      }
    } else {
      // The sides show a strip of a board, not all of them.
      const { uv, normal } = shape.attributes;
      for (let i = 0; i < uv.count; i++) {
        if (normal.getY(i) < 0.5) {
          uv.setY(i, uv.getY(i) * 0.06 + 0.2);
        }
      }
    }
    const wood = new THREE.MeshStandardMaterial({
      map: boards,
      normalMap: bumps,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.78,
      color: "#d2b797",
    });
    const table = new THREE.Mesh(shape, wood);
    table.position.set(left + wide / 2, -thick / 2, top + deep / 2);
    table.receiveShadow = table.castShadow = true;
    this.group.add(table);
    const [middle, back] = [left + wide / 2, top - 1.35];

    const earth = drawn(512, (ctx, size) => speckled(ctx, size, "#7d6242", 2600, 6));
    earth.repeat.set(8, 6);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 20).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: earth, roughness: 1 }),
    );
    floor.position.set(middle, FLOOR, back + 10);
    floor.receiveShadow = true;
    const woven = matting();
    woven.repeat.set(7, 5);
    const mat = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 3.2).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: woven, bumpMap: woven, bumpScale: 3, roughness: 1 }),
    );
    mat.position.set(middle, FLOOR + 0.02, top + deep + 1.2);
    mat.receiveShadow = true;
    this.group.add(floor, mat);

    // The wall, with low openings that hold scrolls. A painted band runs over them.
    const plaster = drawn(512, (ctx, size) => speckled(ctx, size, "#ffffff", 1800, 9));
    plaster.repeat.set(0.35, 0.35);
    const wall = new THREE.Shape(
      [
        [-13, FLOOR],
        [13, FLOOR],
        [13, 5],
        [-13, 5],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    );
    const [holeWide, holeLow, holeHigh] = [1.9, -1.02, 0.02];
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
    ]) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(26, high),
        new THREE.MeshStandardMaterial({ color: colour, roughness: 1 }),
      );
      stripe.position.set(middle, y, back + 0.022);
      stripe.receiveShadow = true;
      this.group.add(stripe);
    }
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
      [left - 0.75, top + 0.2, 1.15],
      [left + wide + 0.75, top + 0.1, 1.2],
      [left - 0.7, top + 1.25, 0.95],
      [left + wide + 0.8, top + 1.3, 1],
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
