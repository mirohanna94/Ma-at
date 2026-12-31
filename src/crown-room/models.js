// The crowns themselves, built up out of beaten gold, stone, leather and felt. Each stands on the brow at y = 0 and faces +z, and a
// head is about 1.25 wide. The great wife's follows the one that Nefertari wears on the walls of her tomb, the circlet the one of
// Princess Sithathoriunet, and the blue crown and the two crowns the many that are painted and carved. None of those three was ever found.
import {
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { ParametricGeometry } from "three/examples/jsm/geometries/ParametricGeometry.js";
import { clamp, lerp, TAU } from "../lib/maths.js";

const HEAD = { wide: 0.62, deep: 0.78, high: 0.6 };
export const RINGS = 406; // as many as the jeweller has counted

const GOLD = "#e2a63c";
const LAPIS = "#1f3f93";
const TURQUOISE = "#2f9c93";
const CARNELIAN = "#b23a1c";

const looks = {};
const look = (name, make) => (looks[name] ??= make());
const gold = () =>
  look(
    "gold",
    () => new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.27, side: DoubleSide }),
  );
const stone = (colour) =>
  look(
    colour,
    () => new MeshPhysicalMaterial({ color: colour, roughness: 0.28, clearcoat: 0.6, side: DoubleSide }),
  );

const part = (parent, shape, surface, x = 0, y = 0, z = 0) => {
  const mesh = new Mesh(shape, surface);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};
const surfaceOf = (place, across, down) =>
  new ParametricGeometry((u, v, target) => target.set(...place(u, v)), across, down);
const smooth = (from, to, value) => {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};

// Gold with stones set into it. What is drawn is drawn three times: in colour, as metal or stone, and in relief.
function inlaid(wide, high, draw) {
  const pens = ["colour", "metal", "relief"].map(() => {
    const canvas = document.createElement("canvas");
    canvas.width = wide;
    canvas.height = high;
    return canvas.getContext("2d");
  });
  const inks = {
    gold: [GOLD, "rgb(0,72,255)", "#fff"],
    lapis: [LAPIS, "rgb(0,82,0)", "#555"],
    turquoise: [TURQUOISE, "rgb(0,92,0)", "#555"],
    carnelian: [CARNELIAN, "rgb(0,76,0)", "#555"],
    groove: ["#6b430f", "rgb(0,140,200)", "#222"],
  };
  draw((ink, shape) => {
    pens.forEach((pen, which) => {
      pen.fillStyle = pen.strokeStyle = inks[ink][which];
      shape(pen);
    });
  });
  const [map, metal, relief] = pens.map((pen) => {
    const texture = new CanvasTexture(pen.canvas);
    texture.anisotropy = 8;
    return texture;
  });
  map.colorSpace = SRGBColorSpace;
  return new MeshStandardMaterial({
    map,
    metalness: 1,
    metalnessMap: metal,
    roughness: 1,
    roughnessMap: metal,
    bumpMap: relief,
    bumpScale: 2.5,
    side: DoubleSide,
  });
}

// ---- The cobra on the brow ----

function cobra(size = 1, tail = true) {
  const group = new Group();
  const spine = [
    [0, 0.5, -0.5],
    [0.1, 0.36, -0.25],
    [-0.09, 0.2, -0.08],
    [0, 0.02, 0.05],
    [0, 0.06, 0.2],
    [0, 0.24, 0.24],
    [0, 0.42, 0.2],
    [0, 0.53, 0.23],
  ]
    .slice(tail ? 0 : 3)
    .map((at) => new Vector3(...at));
  part(group, new TubeGeometry(new CatmullRomCurve3(spine), 70, 0.036, 10), gold());
  // The hood, spread out, with stones in it.
  const hood = part(group, new SphereGeometry(0.15, 24, 18), gold(), 0, 0.29, 0.235);
  hood.scale.set(0.95, 1.35, 0.3);
  for (let row = 0; row < 5; row++) {
    const wide = [0.05, 0.075, 0.08, 0.066, 0.04][row];
    const bar = part(
      group,
      new SphereGeometry(1, 14, 8),
      stone([LAPIS, CARNELIAN, TURQUOISE][row % 3]),
      0,
      0.165 + row * 0.06,
      0.268 + (row === 2 ? 0.006 : row % 4 ? 0.003 : -0.009),
    );
    bar.scale.set(wide, 0.019, 0.014);
  }
  const head = part(group, new SphereGeometry(0.062, 18, 14), gold(), 0, 0.555, 0.27);
  head.scale.set(0.9, 0.72, 1.5);
  for (const side of [-1, 1]) {
    part(group, new SphereGeometry(0.014, 10, 8), stone(CARNELIAN), side * 0.043, 0.575, 0.3);
  }
  group.scale.setScalar(size);
  return group;
}

// ---- The crown of the great wife ----

// Where the skin of the head is: round it from the front, and down from the top of it. From `along` 1 it hangs straight down.
function onHead(round, along, away = 0) {
  const over = Math.min(along, 1) * (Math.PI / 2);
  const hangs = Math.max(0, along - 1);
  const wide = Math.sin(over) * (1 - hangs * 0.05);
  return [
    Math.sin(round) * wide * (HEAD.wide + away),
    Math.cos(over) * (HEAD.high + away) - hangs * 1.15,
    Math.cos(round) * wide * (HEAD.deep + away),
  ];
}

// How far down the bird reaches: to the brow in front, over the ears to the jaw, and to the neck behind.
const LONGEST = 1.92;
function birdReaches(round) {
  const away = Math.abs(round);
  const wing = smooth(0.62, 1.12, away) * (1 - smooth(1.95, 2.35, away));
  const tail = smooth(2.3, 2.6, away) * 0.36;
  const tips = 0.035 * Math.abs(Math.sin(round * 12));
  return 0.97 + wing * 0.92 + tail - (wing || tail ? tips : 0);
}

const feathered = () =>
  look("feathered", () =>
    inlaid(2048, 1024, (ink) => {
      ink("gold", (pen) => pen.fillRect(0, 0, 2048, 1024));
      const down = (along) => (1 - along / LONGEST) * 1024;
      // Small feathers lie over each other like the scales of a fish, from the bottom row up.
      const rows = 9;
      const many = 44;
      const wide = 2048 / many;
      for (let row = rows; row >= 0; row--) {
        const y = 1024 - down(0.12 + row * 0.105);
        const tall = 74;
        for (let i = -1; i <= many; i++) {
          const x = (i + (row % 2) / 2) * wide;
          const scale = (grown) => (pen) => {
            pen.beginPath();
            pen.moveTo(x + grown, y - tall);
            pen.lineTo(x + grown, y - 10);
            pen.quadraticCurveTo(x + grown, y + 22 - grown, x + wide / 2, y + 22 - grown);
            pen.quadraticCurveTo(x + wide - grown, y + 22 - grown, x + wide - grown, y - 10);
            pen.lineTo(x + wide - grown, y - tall);
            pen.fill();
          };
          ink("groove", scale(0));
          ink("gold", scale(3));
          ink(["lapis", "turquoise", "lapis", "carnelian"][row % 4], scale(9));
        }
      }
      // And the long ones of the wings hang down below them, with a gold rib along each.
      const from = 1024 - down(1.12);
      ink("groove", (pen) => pen.fillRect(0, from - 6, 2048, 1024));
      ink("gold", (pen) => pen.fillRect(0, from, 2048, 22));
      const long = 60;
      for (let i = 0; i < long; i++) {
        const x = (i * 2048) / long;
        const across = 2048 / long;
        ink("gold", (pen) => pen.fillRect(x + 1.5, from + 26, across - 3, 1024));
        [
          ["lapis", 34, 170],
          ["carnelian", 214, 40],
          ["turquoise", 264, 400],
        ].forEach(([ink2, at, tall]) =>
          ink(ink2, (pen) => {
            pen.fillRect(x + 4.5, from + at, across / 2 - 6, tall);
            pen.fillRect(x + across / 2 + 1.5, from + at, across / 2 - 6, tall);
          }),
        );
      }
    }),
  );

const plume = () =>
  look("plume", () => {
    const surface = inlaid(256, 1024, (ink) => {
      ink("gold", (pen) => pen.fillRect(0, 0, 256, 1024));
      for (let y = -90; y < 1024; y += 15) {
        for (const side of [-1, 1]) {
          ink("groove", (pen) => {
            pen.lineWidth = 3.5;
            pen.beginPath();
            pen.moveTo(128, y + 62);
            pen.quadraticCurveTo(128 + side * 70, y + 44, 128 + side * 132, y);
            pen.stroke();
          });
        }
      }
      ink("gold", (pen) => pen.fillRect(114, 0, 28, 1024));
      ink("lapis", (pen) => pen.fillRect(122, 0, 12, 1024));
    });
    return surface;
  });

const FEATHER = { wide: 0.36, tall: 1.72, thick: 0.035 };
function tallFeather() {
  const { wide, tall, thick } = FEATHER;
  const shape = new Shape();
  shape.moveTo(-wide * 0.36, 0);
  shape.bezierCurveTo(-wide * 0.46, tall * 0.4, -wide * 0.56, tall * 0.75, -wide * 0.46, tall * 0.9);
  shape.bezierCurveTo(-wide * 0.36, tall * 1.02, wide * 0.36, tall * 1.02, wide * 0.46, tall * 0.9);
  shape.bezierCurveTo(wide * 0.56, tall * 0.75, wide * 0.46, tall * 0.4, wide * 0.36, 0);
  const plate = new ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 24,
  });
  const at = plate.attributes.position;
  const uv = plate.attributes.uv;
  for (let i = 0; i < at.count; i++) {
    uv.setXY(i, at.getX(i) / (wide * 1.12) + 0.5, at.getY(i) / tall);
    // The tip bends forward a little, as a real one does.
    at.setZ(i, at.getZ(i) + 0.16 * (at.getY(i) / tall) ** 3);
  }
  plate.computeVertexNormals();
  return plate;
}

function vulture(accent = CARNELIAN) {
  const crown = new Group();
  const skin = (away) =>
    surfaceOf(
      (u, v) => {
        const round = (u - 0.5) * TAU;
        return onHead(round, v * birdReaches(round), away);
      },
      240,
      60,
    );
  const outer = skin(0.03);
  const uv = outer.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const [u, v] = [uv.getX(i), uv.getY(i)];
    uv.setY(i, 1 - (v * birdReaches((u - 0.5) * TAU)) / LONGEST);
  }
  part(crown, outer, feathered());
  part(crown, skin(0), gold());
  // A rounded edge all the way round it.
  const edge = Array.from({ length: 260 }, (_, i) => {
    const round = (i / 260 - 0.5) * TAU;
    return new Vector3(...onHead(round, birdReaches(round), 0.016));
  });
  part(crown, new TubeGeometry(new CatmullRomCurve3(edge, true), 700, 0.018, 8, true), gold());

  // Her neck comes forward over the brow, and she looks at whoever stands before the queen.
  const neck = [
    onHead(0, 0.45, 0.02),
    onHead(0, 0.7, 0.06),
    onHead(0, 0.9, 0.1),
    onHead(0, 0.98, 0.17),
    [0, 0.13, HEAD.deep + 0.27],
  ].map((at) => new Vector3(...at));
  part(crown, new TubeGeometry(new CatmullRomCurve3(neck), 40, 0.056, 14), gold());
  const head = part(crown, new SphereGeometry(0.076, 22, 18), gold(), 0, 0.14, HEAD.deep + 0.29);
  head.scale.set(0.82, 0.86, 1.2);
  const beak = [
    [0, 0.145, HEAD.deep + 0.34],
    [0, 0.14, HEAD.deep + 0.42],
    [0, 0.1, HEAD.deep + 0.455],
    [0, 0.055, HEAD.deep + 0.445],
  ].map((at) => new Vector3(...at));
  part(crown, new TubeGeometry(new CatmullRomCurve3(beak), 16, 0.026, 10), gold());
  part(crown, new SphereGeometry(0.02, 10, 8), gold(), ...beak.at(-1).toArray());
  for (const side of [-1, 1]) {
    part(crown, new SphereGeometry(0.018, 12, 10), stone("#17120f"), side * 0.056, 0.16, HEAD.deep + 0.325);
  }

  // The ring on top, with cobras standing round it, and then the feathers and the sun.
  const top = new Group();
  top.position.y = HEAD.high - 0.03;
  crown.add(top);
  part(top, new CylinderGeometry(0.4, 0.36, 0.2, 48), stone(accent), 0, 0.1, 0);
  part(top, new TorusGeometry(0.4, 0.022, 10, 60).rotateX(Math.PI / 2), gold(), 0, 0.2, 0);
  part(top, new TorusGeometry(0.362, 0.018, 10, 60).rotateX(Math.PI / 2), gold(), 0, 0.01, 0);
  for (let i = 0; i < 20; i++) {
    const turn = (i * TAU) / 20;
    const small = new Group();
    const hood = part(small, new SphereGeometry(0.05, 12, 10), gold(), 0, 0.07, 0);
    hood.scale.set(0.85, 1.5, 0.45);
    part(small, new SphereGeometry(0.03, 12, 10), stone(CARNELIAN), 0, 0.165, 0).scale.z = 0.5;
    small.position.set(Math.sin(turn) * 0.385, 0.2, Math.cos(turn) * 0.385);
    small.rotation.y = turn;
    top.add(small);
  }
  for (const side of [-1, 1]) {
    const feather = part(top, tallFeather(), plume(), side * 0.17, 0.18, -0.02);
    feather.rotation.set(-0.05, 0, side * -0.035);
  }
  const sun = part(top, new SphereGeometry(0.24, 40, 24), gold(), 0, 0.52, 0.09);
  sun.scale.z = 0.09;
  part(top, new TorusGeometry(0.24, 0.018, 12, 60), gold(), 0, 0.52, 0.09);
  return crown;
}

// ---- The blue crown ----

// It swells out from the brow to a sharp ridge that runs from front to back, higher at the back, and closes over the top.
function onBlueCrown(round, along) {
  const RIDGE = 0.6;
  const below = along < RIDGE;
  const share = below ? along / RIDGE : (along - RIDGE) / (1 - RIDGE);
  const size = below ? 1 + 0.27 * share ** 1.5 : 1.27 * Math.max(0, Math.cos((share * Math.PI) / 2)) ** 0.72;
  const high = below ? share * 0.84 : 0.84 + 0.62 * Math.sin((share * Math.PI) / 2);
  const front = Math.cos(round);
  const lean = -0.4 * along ** 1.4;
  // The ridge is on the sides. In front and behind it's round.
  const sides = lerp(0.93, 1, Math.abs(Math.sin(round)) ** 1.5);
  const z = front * size * sides * HEAD.deep + lean;
  return [Math.sin(round) * size * HEAD.wide * 1.02, high - z * 0.17 * along + 0.02, z];
}

const leather = () =>
  look(
    "leather",
    () =>
      new MeshPhysicalMaterial({
        color: "#1d4bb0",
        roughness: 0.44,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
        side: DoubleSide,
      }),
  );

function sewnRings() {
  const ring = new TorusGeometry(0.0215, 0.0062, 6, 14);
  const rings = new InstancedMesh(ring, gold(), RINGS);
  const stamp = new Object3D();
  const [here, ahead, up, facing] = [0, 0, 0, 0].map(() => new Vector3());
  // Each row has as many as go round it, so they lie equally far apart everywhere.
  const rows = [0.13, 0.215, 0.3, 0.385, 0.47, 0.545, 0.65, 0.73, 0.81, 0.885, 0.95];
  const around = rows.map((along) => {
    let length = 0;
    for (let i = 0; i < 40; i++) {
      here.set(...onBlueCrown((i / 40) * TAU, along));
      ahead.set(...onBlueCrown(((i + 1) / 40) * TAU, along));
      length += here.distanceTo(ahead);
    }
    return length;
  });
  const all = around.reduce((sum, length) => sum + length, 0);
  let left = RINGS;
  let index = 0;
  rows.forEach((along, row) => {
    const many = row === rows.length - 1 ? left : Math.round((RINGS * around[row]) / all);
    left -= many;
    for (let i = 0; i < many; i++) {
      const round = ((i + (row % 2) / 2) / many) * TAU;
      here.set(...onBlueCrown(round, along));
      ahead.set(...onBlueCrown(round + 0.01, along)).sub(here);
      up.set(...onBlueCrown(round, along + 0.01)).sub(here);
      facing.crossVectors(ahead, up).normalize();
      stamp.position.copy(here).addScaledVector(facing, 0.004);
      stamp.lookAt(stamp.position.clone().add(facing));
      stamp.updateMatrix();
      rings.setMatrixAt(index++, stamp.matrix);
    }
  });
  return rings;
}

function streamers(parent, colour, z = -HEAD.deep, y = 0.02) {
  for (const side of [-1, 1]) {
    const ribbon = part(
      parent,
      surfaceOf(
        (u, v) => [
          side * (0.07 + v * 0.13) + (u - 0.5) * lerp(0.09, 0.14, v),
          y - v * 0.95,
          z - 0.03 - Math.sin(v * 2.6) * 0.1 + Math.sin(v * 9 + side) * 0.012,
        ],
        4,
        40,
      ),
      colour,
    );
    ribbon.name = "streamer";
  }
}

function blue(accent = CARNELIAN) {
  const crown = new Group();
  part(
    crown,
    surfaceOf((u, v) => onBlueCrown(u * TAU, v), 160, 90),
    leather(),
  );
  crown.add(sewnRings());
  // The ridge is bound in gold, and so is the brow.
  const line = (along, away = 1) =>
    new CatmullRomCurve3(
      Array.from({ length: 90 }, (_, i) => {
        const [x, y, z] = onBlueCrown((i / 90) * TAU, along);
        return new Vector3(x * away, y, z * away);
      }),
      true,
    );
  part(crown, new TubeGeometry(line(0.6), 260, 0.013, 8, true), gold());
  const band = surfaceOf(
    (u, v) => {
      const [x, , z] = onBlueCrown(u * TAU, 0.02);
      return [x * 1.022, -0.055 + v * 0.15, z * 1.022];
    },
    120,
    2,
  );
  part(crown, band, gold());
  for (const y of [-0.055, 0.095]) {
    const rim = line(0.02, 1.024);
    rim.points.forEach((point) => (point.y = y));
    part(crown, new TubeGeometry(rim, 200, 0.013, 8, true), gold());
  }
  const snake = cobra(1.15);
  snake.position.set(0, 0, HEAD.deep - 0.02);
  crown.add(snake);
  streamers(crown, stone(accent));
  return crown;
}

// ---- The circlet ----

function circlet(accent = LAPIS) {
  const crown = new Group();
  const [wide, deep] = [HEAD.wide * 1.06, HEAD.deep * 1.03];
  const at = (turn, away = 0) => [Math.sin(turn) * (wide + away), Math.cos(turn) * (deep + away)];
  const band = surfaceOf(
    (u, v) => {
      const [x, z] = at(u * TAU);
      return [x, -0.05 + v * 0.1, z];
    },
    120,
    2,
  );
  part(crown, band, gold());
  for (const y of [-0.05, 0.05]) {
    const rim = Array.from({ length: 80 }, (_, i) => {
      const [x, z] = at((i / 80) * TAU);
      return new Vector3(x, y, z);
    });
    part(crown, new TubeGeometry(new CatmullRomCurve3(rim, true), 220, 0.011, 8, true), gold());
  }
  const many = 15;
  for (let i = 1; i < many; i++) {
    const turn = (i / many) * TAU;
    const [x, z] = at(turn, 0.012);
    const flower = new Group();
    flower.position.set(x, 0, z);
    flower.rotation.y = Math.atan2(Math.sin(turn) / wide, Math.cos(turn) / deep);
    part(flower, new CylinderGeometry(0.105, 0.105, 0.018, 32).rotateX(Math.PI / 2), gold());
    for (let petal = 0; petal < 5; petal++) {
      const way = (petal / 5) * TAU + (i % 2 ? 0 : TAU / 10);
      const leaf = part(
        flower,
        new SphereGeometry(1, 16, 12),
        stone((petal + i) % 2 ? CARNELIAN : accent),
        Math.sin(way) * 0.058,
        Math.cos(way) * 0.058,
        0.01,
      );
      leaf.scale.set(0.026, 0.042, 0.016);
      leaf.rotation.z = -way;
    }
    part(flower, new SphereGeometry(0.02, 14, 10), gold(), 0, 0, 0.014);
    crown.add(flower);
  }
  const snake = cobra(0.72, false);
  snake.position.set(0, -0.06, deep - 0.05);
  crown.add(snake);
  streamers(crown, gold(), -deep, -0.03);
  return crown;
}

// ---- The oldest crown ----

const oldGold = () =>
  look(
    "oldGold",
    () => new MeshStandardMaterial({ color: "#b98246", metalness: 1, roughness: 0.46, side: DoubleSide }),
  );

// A plain band that has been dropped, sat on and bent straight again, with some of its stones gone.
function band() {
  const crown = new Group();
  const [wide, deep] = [HEAD.wide * 1.06, HEAD.deep * 1.03];
  const dent = (turn) =>
    1 - 0.035 * Math.max(0, Math.cos((turn - 1.1) * 3)) ** 3 + 0.012 * Math.sin(turn * 5 + 1);
  const at = (turn, y, away = 0) =>
    new Vector3(
      Math.sin(turn) * (wide * dent(turn) + away),
      y + 0.018 * Math.sin(turn * 2 + 0.6),
      Math.cos(turn) * (deep * dent(turn) + away),
    );
  part(
    crown,
    surfaceOf((u, v) => at(u * TAU, -0.075 + v * 0.15).toArray(), 160, 4),
    oldGold(),
  );
  for (const y of [-0.075, 0.075]) {
    const rim = Array.from({ length: 90 }, (_, i) => at((i / 90) * TAU, y));
    part(crown, new TubeGeometry(new CatmullRomCurve3(rim, true), 260, 0.012, 8, true), oldGold());
  }
  for (let i = 1; i < 18; i++) {
    const turn = (i / 18) * TAU;
    const setting = part(crown, new TorusGeometry(0.042, 0.009, 8, 24), oldGold());
    setting.position.copy(at(turn, 0, 0.008));
    setting.rotation.y = Math.atan2(Math.sin(turn) / wide, Math.cos(turn) / deep);
    if (i !== 5 && i !== 15) {
      const gem = part(crown, new SphereGeometry(0.037, 16, 12), stone(i % 2 ? TURQUOISE : CARNELIAN));
      gem.position.copy(at(turn, 0, 0.004));
      gem.scale.z = 0.45;
      gem.rotation.y = setting.rotation.y;
    }
  }
  const snake = cobra(0.66, false);
  snake.traverse((mesh) => mesh.material === gold() && (mesh.material = oldGold()));
  snake.position.set(0, -0.06, deep - 0.05);
  crown.add(snake);
  return crown;
}

// ---- The two crowns ----

const felt = () => look("felt", () => new MeshStandardMaterial({ color: "#efe6d2", roughness: 0.92 }));
const redLeather = () =>
  look(
    "redLeather",
    () => new MeshPhysicalMaterial({ color: "#a5281a", roughness: 0.42, clearcoat: 0.3, side: DoubleSide }),
  );

function double() {
  const crown = new Group();
  const outline = [
    [0.96, 0],
    [1, 0.25],
    [0.98, 0.55],
    [0.86, 0.9],
    [0.64, 1.22],
    [0.44, 1.46],
    [0.34, 1.62],
    [0.32, 1.72],
    [0.37, 1.82],
    [0.38, 1.92],
    [0.3, 2.02],
    [0.14, 2.07],
    [0.0001, 2.08],
  ];
  const curve = new CatmullRomCurve3(outline.map(([x, y]) => new Vector3(x, y, 0)));
  const white = new LatheGeometry(
    curve.getPoints(90).map(({ x, y }) => new Vector2(Math.max(0, x), y)),
    80,
  );
  const spots = white.attributes.position;
  for (let i = 0; i < spots.count; i++) {
    const y = spots.getY(i);
    spots.setXYZ(i, spots.getX(i) * HEAD.wide, y, spots.getZ(i) * HEAD.deep - 0.13 * y ** 1.3 * 0.6);
  }
  white.computeVertexNormals();
  part(crown, white, felt());

  // The red one is open at the top, wider there than at the brow, and stands up tall behind.
  const reaches = (round) => 0.62 + 1.22 * smooth(2.45, 2.9, Math.abs(round));
  const red = (away) =>
    surfaceOf(
      (u, v) => {
        const round = (u - 0.5) * TAU;
        const y = v * reaches(round);
        const size = 1.05 + 0.17 * Math.min(1, y / 0.62) + away;
        return [
          Math.sin(round) * size * HEAD.wide,
          y,
          Math.cos(round) * size * HEAD.deep - Math.max(0, y - 0.6) * 0.16,
        ];
      },
      220,
      24,
    );
  part(crown, red(0), redLeather());
  part(crown, red(-0.03), redLeather());
  const rim = (top) =>
    new CatmullRomCurve3(
      Array.from({ length: 200 }, (_, i) => {
        const round = (i / 200 - 0.5) * TAU;
        const y = top ? reaches(round) : 0;
        const size = 1.045 + 0.17 * Math.min(1, y / 0.62);
        return new Vector3(
          Math.sin(round) * size * HEAD.wide,
          y,
          Math.cos(round) * size * HEAD.deep - Math.max(0, y - 0.6) * 0.16,
        );
      }),
      true,
    );
  part(crown, new TubeGeometry(rim(true), 500, 0.02, 8, true), redLeather());
  part(crown, new TubeGeometry(rim(false), 240, 0.026, 8, true), gold());
  // The curl that comes out of it, which nobody can explain.
  const curl = [new Vector3(0, 0.5, -0.62), new Vector3(0, 0.95, -0.2), new Vector3(0, 1.32, 0.34)];
  const middle = { y: 1.42, z: 0.72 };
  for (let i = 0; i <= 26; i++) {
    const turn = Math.PI * 0.86 - (i / 26) * TAU * 1.45;
    const wide = 0.24 * (1 - (i / 26) * 0.78);
    curl.push(new Vector3(0, middle.y + Math.sin(turn) * wide, middle.z + Math.cos(turn) * wide));
  }
  curl.forEach((point, i) => (point.x = 0.42 * (1 - Math.min(1, i / 3)) + 0.16));
  part(crown, new TubeGeometry(new CatmullRomCurve3(curl), 160, 0.02, 10), gold());
  const snake = cobra(1.1);
  snake.position.set(0, 0, HEAD.deep * 1.06);
  crown.add(snake);
  return crown;
}

const MODELS = { vulture, blue, circlet, double, band };
/** How high the middle of each is over the brow, and how far away one stands to see all of it. */
export const SIZES = {
  vulture: { middle: 0.66, away: 8.8 },
  blue: { middle: 0.42, away: 6.6 },
  circlet: { middle: 0, away: 5 },
  band: { middle: 0, away: 5 },
  double: { middle: 0.85, away: 7.8 },
};
const made = {};
/** `accent` is the colour of the pharaoh that it was made for. Those that are alike share their shapes. */
export const crownModel = (kind, accent) => (made[kind + accent] ??= MODELS[kind](accent)).clone();
