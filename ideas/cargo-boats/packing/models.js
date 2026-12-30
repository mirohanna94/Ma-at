// The cargo, the cedar boat and the quay, made to be looked at from close by. One square of the hold is 1 long, and the deck
// is at height 0. The goods follow the tribute painted in Rekhmire's tomb at Thebes: copper in slabs with four corners to hold
// them by, and gold in rings, heaped in baskets.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  CanvasTexture,
  Quaternion,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector2,
  Vector3,
} from "three";
import { HOLDS, KINDS } from "./rules.js";
import { between, chance, makeTextures } from "./textures.js";

const look = (options) => new MeshStandardMaterial({ roughness: 0.9, ...options });
const pictures = makeTextures();
const LOOKS = {
  deck: look({ ...pictures.wood, bumpScale: 1.6 }),
  hull: look({ ...pictures.wood, bumpScale: 1.6, color: "#a8765a", side: DoubleSide }),
  dark: look({ color: "#5b301a", roughness: 0.8 }),
  pole: look({ color: "#8a5a34" }),
  stone: look({ ...pictures.stone, bumpScale: 6 }),
  linen: look({ ...pictures.linen, bumpScale: 1.2 }),
  linenShade: look({ ...pictures.linen, bumpScale: 1.2, color: "#e3d3ac" }),
  rope: look({ color: "#a98549" }),
  basket: look({ ...pictures.basket, bumpScale: 2.5 }),
  gold: look({ color: "#f3b63a", metalness: 0.92, roughness: 0.27 }),
  copper: look({ ...pictures.copper, bumpScale: 1.2, metalness: 0.5, roughness: 0.42 }),
  paving: look({ ...pictures.paving, bumpScale: 2 }),
  mat: look({ ...pictures.mat, bumpScale: 3 }),
  flower: look({ map: pictures.flower.map, side: DoubleSide }),
  jar: look({ color: "#b5673c" }),
  seal: look({ color: "#d8cdb4" }),
};

const mesh = (shape, material, x = 0, y = 0, z = 0) => {
  const made = new Mesh(shape, material);
  made.position.set(x, y, z);
  made.castShadow = made.receiveShadow = true;
  return made;
};

// Gives every face the part of the picture that belongs to its place, so that nothing is stretched.
function wrap(shape, size) {
  const { position, normal } = shape.attributes;
  const flat = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const [nx, ny, nz] = [normal.getX(i), normal.getY(i), normal.getZ(i)].map(Math.abs);
    const [u, v] = ny >= nx && ny >= nz ? [x, z] : nx > nz ? [z, y] : [x, y];
    flat[i * 2] = u / size;
    flat[i * 2 + 1] = v / size;
  }
  shape.setAttribute("uv", new BufferAttribute(flat, 2));
  return shape;
}

// A block with rounded, slightly uneven edges.
function softBox(width, height, depth, round, uneven = 0, steps = 6) {
  const shape = new BoxGeometry(width, height, depth, steps * 2, steps, steps * 2);
  const { position } = shape.attributes;
  const point = new Vector3();
  const core = new Vector3();
  const half = new Vector3(width / 2 - round, height / 2 - round, depth / 2 - round);
  const shift = chance() * 50;
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    // The corners need points close to them to be round.
    for (const [axis, long] of [
      ["x", width],
      ["y", height],
      ["z", depth],
    ]) {
      const part = (point[axis] / long) * 2;
      point[axis] = (Math.sign(part) * Math.abs(part) ** 0.62 * long) / 2;
    }
    core.copy(point).clamp(half.clone().negate(), half);
    point.sub(core).normalize().multiplyScalar(round).add(core);
    const wave =
      Math.sin(point.x * 5 + shift) * Math.sin(point.z * 4.3 + shift * 2) * Math.sin(point.y * 6 + shift);
    point.multiplyScalar(1 + wave * uneven);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  shape.computeVertexNormals();
  return shape;
}

const rope = (points, thick = 0.035, closed = false) =>
  mesh(
    new TubeGeometry(
      new CatmullRomCurve3(
        points.map(([x, y, z]) => new Vector3(x, y, z)),
        closed,
        "catmullrom",
        0.15,
      ),
      points.length * 6,
      thick,
      6,
      closed,
    ),
    LOOKS.rope,
  );
const aroundX = (z, halfWide, high, thick) =>
  rope(
    [
      [-halfWide, 0.03, z],
      [-halfWide, high, z],
      [halfWide, high, z],
      [halfWide, 0.03, z],
    ],
    thick,
    true,
  );
const aroundZ = (x, halfDeep, high, thick) =>
  rope(
    [
      [x, 0.03, -halfDeep],
      [x, high, -halfDeep],
      [x, high, halfDeep],
      [x, 0.03, halfDeep],
    ],
    thick,
    true,
  );

export function pole([ax, ay, az], [bx, by, bz], thick, material = LOOKS.pole, thin = thick, sides = 10) {
  const from = new Vector3(ax, ay, az);
  const way = new Vector3(bx, by, bz).sub(from);
  const made = mesh(new CylinderGeometry(thin, thick, way.length(), sides), material);
  made.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize()));
  made.position.copy(from).addScaledVector(way, 0.5);
  return made;
}

// ---- The goods. Each stands on y = 0 with its middle at 0, and lies along z unless it is turned ----

// Masons painted a mark in red on blocks as they left the quarry, so that the builders knew where they belonged.
function masonsMark(number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext("2d");
  pen.strokeStyle = pen.fillStyle = "rgba(150,44,24,.82)";
  pen.lineWidth = 13;
  pen.lineCap = "round";
  const line = (...points) => {
    pen.beginPath();
    points.forEach(([x, y], i) => pen[i ? "lineTo" : "moveTo"](x, y));
    pen.stroke();
  };
  const marks = [
    () => {
      line([128, 40], [128, 216]);
      line([60, 100], [128, 40], [196, 100]);
      line([84, 160], [172, 160]);
    },
    () => {
      pen.beginPath();
      pen.ellipse(128, 86, 34, 44, 0, 0, 7);
      pen.stroke();
      line([128, 130], [128, 220]);
      line([66, 146], [190, 146]);
    },
    () => {
      line([54, 60], [202, 60], [202, 196], [54, 196], [54, 60]);
      line([54, 196], [202, 60]);
    },
  ];
  marks[number % marks.length]();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return look({ map: texture, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
}

function stone(number) {
  const all = new Group();
  const high = 1.05;
  all.add(mesh(wrap(softBox(1.84, high, 2.84, 0.09, 0.012, 9), 1.9), LOOKS.stone, 0, high / 2 + 0.08, 0));
  const mark = new Mesh(new PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), masonsMark(number));
  mark.position.set(0.1, high + 0.1, 0.25);
  mark.rotation.y = [0.2, -0.3, 0.1][number % 3];
  mark.receiveShadow = true;
  all.add(mark);
  // Two timbers under it, so that ropes can go round.
  for (const z of [-0.85, 0.85]) {
    all.add(mesh(new BoxGeometry(1.9, 0.12, 0.2), LOOKS.pole, 0, 0.06, z));
  }
  return all;
}

function slab() {
  const [w, h, dent] = [0.4, 0.88, 0.17];
  const outline = new Shape();
  outline.moveTo(-w, -h);
  outline.quadraticCurveTo(0, -h + dent * 1.3, w, -h);
  outline.quadraticCurveTo(w - dent, 0, w, h);
  outline.quadraticCurveTo(0, h - dent * 1.3, -w, h);
  outline.quadraticCurveTo(-w + dent, 0, -w, -h);
  const shape = new ExtrudeGeometry(outline, {
    depth: 0.075,
    bevelEnabled: true,
    bevelSize: 0.045,
    bevelThickness: 0.035,
    bevelSegments: 2,
    curveSegments: 10,
  }).rotateX(-Math.PI / 2);
  return wrap(shape, 0.9);
}
const SLAB = slab();
function copper() {
  const all = new Group();
  for (let i = 0; i < 4; i++) {
    const one = mesh(SLAB, LOOKS.copper, between(-0.025, 0.025), 0.045 + i * 0.158, between(-0.03, 0.03));
    one.rotation.y = between(-0.05, 0.05) + (i % 2 ? Math.PI : 0);
    all.add(one);
  }
  return all;
}

const FOLD = Array.from({ length: 5 }, () => wrap(softBox(0.8, 0.15, 0.8, 0.07, 0.03, 5), 0.8));
function linen() {
  const all = new Group();
  FOLD.forEach((shape, i) => {
    const one = mesh(
      shape,
      i % 2 ? LOOKS.linenShade : LOOKS.linen,
      between(-0.02, 0.02),
      0.085 + i * 0.135,
      between(-0.02, 0.02),
    );
    one.rotation.y = between(-0.05, 0.05);
    all.add(one);
  });
  all.add(aroundX(0.03, 0.425, 0.725, 0.026), aroundZ(-0.03, 0.425, 0.73, 0.026));
  const knot = mesh(new TorusGeometry(0.07, 0.026, 6, 12), LOOKS.rope, -0.03, 0.765, 0.03);
  knot.rotation.set(1.3, 0, 0.7);
  all.add(knot);
  return all;
}

const BASKET = new LatheGeometry(
  [
    [0, 0.02],
    [0.3, 0.02],
    [0.37, 0.14],
    [0.43, 0.42],
    [0.45, 0.44],
    [0.42, 0.45],
    [0.38, 0.38],
    [0, 0.3],
  ].map(([radius, high]) => new Vector2(radius, high)),
  28,
);
const RING = new TorusGeometry(0.115, 0.034, 8, 20);
function gold() {
  const all = new Group();
  all.add(mesh(BASKET, LOOKS.basket));
  const layers = [
    [9, 0.27, 0.42],
    [6, 0.16, 0.5],
    [3, 0.06, 0.58],
  ];
  for (const [count, far, high] of layers) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + between(-0.2, 0.2);
      const one = mesh(
        RING,
        LOOKS.gold,
        Math.cos(angle) * far,
        high + between(-0.02, 0.03),
        Math.sin(angle) * far,
      );
      one.rotation.set(Math.PI / 2 + between(-0.6, 0.6), between(-0.6, 0.6), chance() * 3);
      all.add(one);
    }
  }
  return all;
}

const MAKE = { stone, copper, linen, gold };
export const HEIGHT = { stone: 1.14, copper: 0.68, linen: 0.76, gold: 0.62 };
let made = 0;
export function makeGoods(kind) {
  const all = MAKE[kind](made++);
  // An unseen box a little bigger than the thing itself, so that a finger finds it.
  const { w, h } = KINDS[kind];
  const grip = new Mesh(new BoxGeometry(w, HEIGHT[kind], h), new MeshStandardMaterial({ visible: false }));
  grip.position.y = HEIGHT[kind] / 2;
  all.add(grip);
  all.userData.grip = grip;
  return all;
}

// ---- The boat ----

const SHAPES = {
  small: { beam: 3.15, bow: -6.9, stern: 6.5, cabin: 4.75 },
  big: { beam: 4.15, bow: -8.6, stern: 8.1, cabin: 5.85 },
};
export const boatShape = (size) => SHAPES[size];
export const WATER = -1.05;
const RAIL = 0.42;

// An open papyrus flower: green at the foot, and paler where it opens.
const FLOWER = new LatheGeometry(
  [
    [0, 0],
    [0.2, 0],
    [0.24, 0.16],
    [0.36, 0.42],
    [0.52, 0.62],
    [0.47, 0.64],
    [0.3, 0.58],
    [0, 0.55],
  ].map(([radius, up]) => new Vector2(radius, up)),
  24,
);

function hullSurface({ beam, bow, stern }) {
  const steps = 60;
  const end = (z) => (z < 0 ? z / bow : z / stern); // 0 in the middle and 1 at either end
  const half = (z) => beam * Math.max(0.02, 1 - end(z) ** 2.7);
  const rise = (z) => 2.5 * Math.max(0, end(z) - 0.42) ** 2.1 * (z < 0 ? 1.15 : 1);
  const at = (step) => bow + ((stern - bow) * step) / steps;
  // Rows from one side to the other. `row` gives the place for a z, and which part of the picture goes there.
  const strip = (rows, material, size) => {
    const places = [];
    const flat = [];
    const order = [];
    for (let step = 0; step <= steps; step++) {
      const z = at(step);
      rows.forEach((row, i) => {
        const [x, y, u = x] = row(z);
        places.push(x, y, z);
        flat.push(u / size, z / size);
        if (step && i) {
          const here = step * rows.length + i;
          const before = here - rows.length;
          order.push(before - 1, here - 1, before, before, here - 1, here);
        }
      });
    }
    const shape = new BufferGeometry();
    shape.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
    shape.setAttribute("uv", new BufferAttribute(new Float32Array(flat), 2));
    shape.setIndex(order);
    shape.computeVertexNormals();
    return mesh(shape, material);
  };
  return { half, rise, strip };
}

export function makeBoat(size) {
  const shape = SHAPES[size];
  const { half, rise, strip } = hullSurface(shape);
  const boat = new Group();
  const deckLook = LOOKS.deck.clone();
  deckLook.side = DoubleSide;
  boat.add(
    strip(
      [-1, -0.5, 0, 0.5, 1].map((part) => (z) => [part * half(z) * 0.95, rise(z)]),
      deckLook,
      4,
    ),
  );
  for (const side of [-1, 1]) {
    const top = (z) => rise(z) + RAIL;
    boat.add(
      strip(
        [
          (z) => [side * half(z) * 0.95, rise(z) - 0.02, 0],
          (z) => [side * half(z) * 0.955, top(z), 0.45],
          (z) => [side * (half(z) + 0.1), top(z), 0.75],
          (z) => [side * (half(z) + 0.1), top(z) - 0.17, 0.95],
          (z) => [side * half(z), top(z) - 0.18, 1],
          (z) => [side * half(z) * 0.93, rise(z) - 0.55, 1.8],
          (z) => [side * half(z) * 0.72, Math.max(WATER - 0.4, rise(z) - 1.5), 2.9],
        ],
        LOOKS.hull,
        4,
      ),
    );
  }
  // The beams that hold her sides together stick out through the planks.
  const hold = HOLDS[size];
  for (let z = -hold.length / 2; z <= hold.length / 2; z += 1) {
    for (const side of [-1, 1]) {
      boat.add(
        mesh(
          softBox(0.42, 0.2, 0.24, 0.03, 0, 2),
          LOOKS.dark,
          side * (half(z) + 0.02),
          RAIL - 0.42 + rise(z),
          z,
        ),
      );
    }
  }
  // Both ends curve up into a papyrus flower, bound with rope.
  for (const [z, way] of [
    [shape.bow, -1],
    [shape.stern, 1],
  ]) {
    const foot = rise(z);
    const curve = new CatmullRomCurve3(
      [
        [-0.9, -0.75],
        [-0.15, 0.1],
        [0.32, 1],
        [0.36, 1.75],
      ].map(([out, up]) => new Vector3(0, foot + up, z + way * out)),
    );
    boat.add(mesh(new TubeGeometry(curve, 20, 0.2, 12), LOOKS.hull));
    for (const part of [0.5, 0.56, 0.62, 0.86, 0.91]) {
      const band = mesh(new TorusGeometry(0.21, 0.035, 6, 18), LOOKS.rope);
      band.position.copy(curve.getPoint(part));
      band.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), curve.getTangent(part));
      boat.add(band);
    }
    const flower = mesh(FLOWER, LOOKS.flower);
    flower.position.copy(curve.getPoint(1));
    flower.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), curve.getTangent(1));
    boat.add(flower);
  }
  boat.add(...mastFoot());
  boat.add(...cabin(shape, rise));
  for (const side of [-1, 1]) {
    const z = shape.stern - 1.15;
    const high = rise(z);
    boat.add(pole([side * 0.95, high, z], [side * 0.95, high + 1.05, z], 0.09, LOOKS.dark));
    boat.add(pole([side * 0.8, high + 1.35, z - 1], [side * 1.75, WATER + 0.1, z + 2.1], 0.075));
    const blade = mesh(softBox(0.12, 0.42, 1.5, 0.05, 0, 3), LOOKS.hull, side * 1.78, WATER + 0.12, z + 2.25);
    blade.rotation.x = 0.42;
    boat.add(blade);
  }
  boat.add(squares(size));
  return boat;
}

// The mast is taken down while she's loaded, and only its foot stands in the deck.
const mastFoot = () => [
  mesh(softBox(0.92, 0.14, 0.92, 0.04, 0, 3), LOOKS.dark, 0, 0.07, 0),
  pole([0, 0, 0], [0, 0.62, 0], 0.29, LOOKS.pole, 0.27, 18),
  ...[0.24, 0.32, 0.4].map((y) => {
    const band = mesh(new TorusGeometry(0.29, 0.04, 6, 24), LOOKS.rope, 0, y, 0);
    band.rotation.x = Math.PI / 2;
    return band;
  }),
];

function cabin({ cabin: z, beam }, rise) {
  const [wide, deep, high] = [beam * 0.62, 1.55, 0.72];
  const foot = rise(z) - 0.03;
  // A low shelter of matting with a bowed roof.
  const mat = new CylinderGeometry(wide * 1.25, wide * 1.25, deep, 24, 1, true, -0.42, 0.84);
  mat.rotateX(-Math.PI / 2);
  const top = mesh(mat, LOOKS.mat.clone(), 0, foot + high + 0.18 - wide * 1.25, z);
  top.material.side = DoubleSide;
  top.scale.x = 1.98;
  return [
    mesh(wrap(new BoxGeometry(wide * 2, high, deep - 0.1), 1.6), LOOKS.mat, 0, foot + high / 2, z),
    top,
    ...[-1, 1].flatMap((side) =>
      [-1, 1].map((end) =>
        pole(
          [side * wide, foot, z + (end * deep) / 2],
          [side * wide, foot + high + 0.05, z + (end * deep) / 2],
          0.06,
          LOOKS.dark,
        ),
      ),
    ),
  ];
}

// The squares, scored into the deck so faintly that they look like part of the boat.
function squares(size) {
  const hold = HOLDS[size];
  const [across, down] = [hold[0].length, hold.length];
  const canvas = document.createElement("canvas");
  const each = 96;
  canvas.width = across * each;
  canvas.height = down * each;
  const pen = canvas.getContext("2d");
  hold.forEach((line, y) =>
    [...line].forEach((mark, x) => {
      if (mark !== "o") {
        return;
      }
      const [left, top] = [x * each + 5, y * each + 5];
      const side = each - 10;
      pen.fillStyle = "rgba(255,232,190,.17)";
      pen.fillRect(left, top, side, side);
      for (const [shift, colour] of [
        [1.8, "rgba(255,232,190,.6)"],
        [0, "rgba(52,24,8,.8)"],
      ]) {
        pen.strokeStyle = colour;
        pen.lineWidth = 3.4;
        pen.strokeRect(left + shift, top + shift, side, side);
      }
    }),
  );
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const plane = new Mesh(
    new PlaneGeometry(across, down).rotateX(-Math.PI / 2),
    look({ map: texture, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  plane.position.y = 0.012;
  plane.receiveShadow = true;
  return plane;
}

// ---- The quay. Its edge is at x = 0, and it goes on towards smaller x ----

export const QUAY = 0.3;

export function makeQuay(long) {
  const quay = new Group();
  const deep = 40;
  quay.add(mesh(wrap(new BoxGeometry(deep, 3, long), 5.2), LOOKS.paving, -deep / 2 - 0.55, QUAY - 1.54, 0));
  // A row of bigger stones along the edge, and the wall below them.
  for (let z = -long / 2; z < long / 2;) {
    const each = between(2.1, 3.1);
    quay.add(
      mesh(
        wrap(softBox(1.15, 0.55, each - 0.05, 0.06, 0.012, 4), 1.9),
        LOOKS.stone,
        -0.58 + between(-0.03, 0.03),
        QUAY - 0.24,
        z + each / 2,
      ),
    );
    quay.add(
      mesh(
        wrap(softBox(0.9, 0.62, each - 0.06, 0.05, 0.012, 4), 1.9),
        LOOKS.stone,
        -0.52,
        QUAY - 0.83,
        z + each / 2,
      ),
    );
    quay.add(
      mesh(
        wrap(softBox(0.9, 0.7, each - 0.06, 0.05, 0.012, 4), 1.9),
        LOOKS.stone,
        -0.48,
        QUAY - 1.48,
        z + each / 2,
      ),
    );
    z += each;
  }
  return quay;
}

export function mooringPost(x, z) {
  const post = new Group();
  post.add(pole([x, QUAY - 0.2, z], [x, QUAY + 0.75, z], 0.16, LOOKS.dark, 0.2, 14));
  for (const y of [0.32, 0.4, 0.48]) {
    const turn = mesh(new TorusGeometry(0.21, 0.04, 6, 20), LOOKS.rope, x, QUAY + y, z);
    turn.rotation.x = Math.PI / 2;
    post.add(turn);
  }
  return post;
}
export const mooringRope = (from, to) => {
  const [ax, ay, az] = from;
  const [bx, by, bz] = to;
  return rope([from, [(ax + bx) / 2, Math.min(ay, by) - 0.12, (az + bz) / 2], to], 0.045);
};

// Two boards with bars across them, so that nobody slips.
export function gangway(fromX, toX, z) {
  const way = new Group();
  const long = toX - fromX;
  way.add(mesh(wrap(new BoxGeometry(long, 0.09, 1), 4), LOOKS.deck, 0, 0, 0));
  for (let x = -long / 2 + 0.25; x < long / 2; x += 0.42) {
    way.add(mesh(new BoxGeometry(0.07, 0.06, 1.02), LOOKS.dark, x, 0.07, 0));
  }
  way.position.set((fromX + toX) / 2, QUAY + 0.13, z);
  return way;
}

const JAR = new LatheGeometry(
  [
    [0, 0],
    [0.12, 0.02],
    [0.3, 0.42],
    [0.36, 0.8],
    [0.3, 1.06],
    [0.15, 1.18],
    [0.14, 1.36],
    [0.19, 1.42],
    [0, 1.42],
  ].map(([radius, high]) => new Vector2(radius, high)),
  20,
);
export function jars(spots) {
  const all = new Group();
  for (const [x, z, size] of spots) {
    const one = mesh(JAR, LOOKS.jar, x, QUAY, z);
    one.scale.setScalar(size);
    one.rotation.set(between(-0.05, 0.05), chance() * 6, between(-0.05, 0.05));
    all.add(one);
    const lid = mesh(
      new CylinderGeometry(0.13 * size, 0.18 * size, 0.2 * size, 12),
      LOOKS.seal,
      x,
      QUAY + 1.48 * size,
      z,
    );
    all.add(lid);
  }
  return all;
}

// The mast and the rolled sail, laid on trestles until she is ready.
export function mastAshore(x, from, to) {
  const all = new Group();
  const y = QUAY + 0.75;
  all.add(pole([x, y, from], [x, y, to], 0.26, LOOKS.pole, 0.17, 14));
  all.add(pole([x - 0.62, y + 0.05, from + 1], [x - 0.62, y + 0.05, to - 0.8], 0.33, LOOKS.linen, 0.3, 12));
  for (let z = from + 1.4; z < to - 1; z += 0.85) {
    const tie = mesh(new TorusGeometry(0.34, 0.04, 6, 18), LOOKS.rope, x - 0.62, y + 0.05, z);
    all.add(tie);
  }
  for (const z of [from + 1.6, (from + to) / 2, to - 1.6]) {
    for (const side of [-1, 1]) {
      all.add(pole([x - 0.3 + side * 1, QUAY, z], [x - 0.3 - side * 0.35, y - 0.15, z], 0.08, LOOKS.dark));
    }
    all.add(pole([x - 1.2, y - 0.3, z], [x + 0.5, y - 0.3, z], 0.08, LOOKS.dark));
  }
  return all;
}

// Her mast and square sail, put up when she leaves.
export function raisedMast(size) {
  const all = new Group();
  const { beam } = SHAPES[size];
  const high = beam * 2.5;
  const [wide, tall] = [beam * 1.45, high * 0.6];
  all.add(pole([0, 0, 0], [0, high, 0], 0.2, LOOKS.pole, 0.12, 14));
  const sail = new PlaneGeometry(wide * 2, tall, 16, 10);
  const { position } = sail.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y] = [position.getX(i) / wide, (position.getY(i) * 2) / tall];
    position.setZ(i, -0.9 * (1 - x * x) * (1 - y * y * 0.7));
  }
  sail.computeVertexNormals();
  const cloth = mesh(wrap(sail, 1.6), look({ ...pictures.linen, side: DoubleSide }), 0, high * 0.63, -0.22);
  all.add(cloth);
  for (const y of [high * 0.63 + tall / 2, high * 0.63 - tall / 2]) {
    all.add(pole([-wide - 0.3, y, -0.22], [wide + 0.3, y, -0.22], 0.09, LOOKS.dark));
  }
  all.userData.stays = [];
  for (const side of [-1, 1]) {
    all.userData.stays.push(
      rope(
        [
          [0, high * 0.98, 0],
          [side * beam * 0.5, high * 0.45, 1.6],
          [side * beam * 0.86, 0.4, 3],
        ],
        0.03,
      ),
    );
  }
  all.add(...all.userData.stays);
  return all;
}

// A plain house of mud brick, with a parapet, a dark door and small high windows.
const MUD = look({ ...pictures.stone, bumpScale: 1, color: "#c08e5e" });
export function mudHouse(x, z, wide, long, high) {
  const house = new Group();
  const walls = mesh(wrap(softBox(wide, high, long, 0.12, 0.004, 5), 3), MUD, x, QUAY + high / 2, z);
  house.add(walls);
  for (const [px, pz, pw, pl] of [
    [wide / 2 - 0.2, 0, 0.4, long],
    [-wide / 2 + 0.2, 0, 0.4, long],
    [0, long / 2 - 0.2, wide, 0.4],
    [0, -long / 2 + 0.2, wide, 0.4],
  ]) {
    house.add(mesh(wrap(new BoxGeometry(pw, 0.6, pl), 3), MUD, x + px, QUAY + high + 0.25, z + pz));
  }
  const front = x + wide / 2 + 0.01;
  house.add(mesh(new BoxGeometry(0.08, 2.3, 1.15), LOOKS.dark, front, QUAY + 1.15, z + long * 0.18));
  house.add(mesh(new BoxGeometry(0.2, 0.2, 1.7), LOOKS.pole, front, QUAY + 2.4, z + long * 0.18));
  for (const part of [-0.32, -0.12]) {
    house.add(mesh(new BoxGeometry(0.06, 0.5, 0.42), LOOKS.dark, front, QUAY + high * 0.68, z + long * part));
  }
  return house;
}

// A raft of papyrus bundles, tied together, with a deck of mats.
export function reedRaft() {
  const raft = new Group();
  const reeds = look({ ...pictures.mat, bumpScale: 3, color: "#c9b06f" });
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.5;
    const curve = new CatmullRomCurve3(
      [-4.1, -3.4, 0, 3.4, 4.1].map((z, at) => new Vector3(x * (at % 4 ? 1 : 0.55), at % 4 ? 0.1 : 0.75, z)),
    );
    const bundle = new TubeGeometry(curve, 30, 0.29, 10);
    const { uv } = bundle.attributes;
    for (let at = 0; at < uv.count; at++) {
      uv.setXY(at, uv.getY(at) * 0.8, uv.getX(at) * 1.5); // the reeds run along it
    }
    raft.add(mesh(bundle, reeds));
  }
  for (const z of [-3, -1.6, 0, 1.6, 3]) {
    raft.add(
      rope(
        [
          [-1.3, 0.12, z],
          [-0.9, 0.42, z],
          [0.9, 0.42, z],
          [1.3, 0.12, z],
        ],
        0.045,
      ),
    );
  }
  raft.add(mesh(new BoxGeometry(2, 0.05, 5.2), LOOKS.mat, 0, 0.4, 0));
  return raft;
}
