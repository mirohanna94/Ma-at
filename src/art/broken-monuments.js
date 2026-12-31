// What the pharaoh's buildings look like when nobody looks after them: worn, crumbling and ruined. `torn` is for one that
// an enemy has been at. The whole ones are in monuments.js.
import { Color, Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { breakOnce } from "./break-once.js";
import { cutStone } from "./cut-stone.js";
import { breakDown, drifts, plain, rubble } from "./breaking.js";
import { outlineOf } from "../map/rubble.js";
import { smoothPyramid } from "./pyramids.js";
import { addMesh, box, builtMaterial, cylinder, placeShape } from "./shapes.js";
import {
  columnHall,
  GREATER,
  greaterCourt,
  greaterFront,
  greaterHall,
  greaterInner,
  obelisk,
  pylon,
  pylonTower,
} from "./temple-parts.js";

export const WORN = 1;
export const CRUMBLING = 2;
export const RUINED = 3;

const STONES = ["#d8bd8c", "#c9a874", "#e2caa0", "#b8965f"];
const GRANITE = ["#a8705a", "#8f5e4c", "#b97f66"];
const MUD = ["#b98a55", "#a87b4a", "#c99c64"];

// Enemies leave less than the wind does, and leave it black. `torn` is 0 for the wind, and from 1 on it says which way the enemy
// broke it (WAYS_TO_BREAK in src/rules/upkeep.js): how much is left, how it is chewed, and which of the front towers came down.
const TORN = [
  { left: 0.75, grain: 3.4, down: [] },
  { left: 1.3, grain: 2.6, down: [-1] },
  { left: 1.3, grain: 3, down: [1] },
  { left: 0.9, grain: 2.2, down: [-1, 1] },
  { left: 0.5, grain: 1.7, down: [] },
  { left: 1.8, grain: 4.2, down: [1] },
];
const wayOf = (torn) => TORN[(torn - 1) % TORN.length];
const asTorn = (how, torn) => {
  if (!torn) {
    return how;
  }
  const { left, grain } = wayOf(torn);
  const low = how.low * left;
  const seed = how.seed + 7 + torn * 13;
  return { ...how, grain, jag: 0.22, dent: 0.03, soot: 0.8, low, high: Math.max(how.high, low), seed };
};

// What comes down in one piece breaks where it lands (src/art/break-once.js). Afterwards it is part of the ruin, which is one
// still shape, and `heaps` keeps how much ground each lot of it takes up. While somebody is watching, `watched` collects the
// falls instead, so that they can be seen.
let watched = null;
let heaps = [];
const SOOT = new Color("#8f8579");
const colour = new Color();
function comesDown(shape, options, z = 0) {
  const { color } = shape.attributes;
  for (let i = 0; i < color.count; i++) {
    colour.fromBufferAttribute(color, i);
    const light = (colour.r + colour.g + colour.b) / 3;
    colour.lerp(new Color(SOOT.r * light, SOOT.g * light, SOOT.b * light).multiplyScalar(2.6), 0.6);
    color.setXYZ(i, colour.r, colour.g, colour.b);
  }
  const fall = breakOnce(shape, { raw: new Color("#a89a82"), ...options });
  if (watched) {
    watched.push({ fall, z });
    return [];
  }
  const heap = fall.still().translate(0, 0, z);
  heaps.push({ ...outlineOf(heap, fall.side), side: fall.side });
  return [heap];
}
// A tower falls out to its own side, more or less forwards, and never on to the hall or on the people at the altar.
const towersDown = (size, z, torn) =>
  !torn
    ? []
    : wayOf(torn).down.flatMap((side) =>
        comesDown(
          pylonTower(size, side),
          { seed: torn * 17 + side, pieces: 26, ways: [1.7, 1.35, 1.05].map((way) => way * side) },
          z,
        ),
      );
const towersLeft = (torn) => (torn ? [-1, 1].filter((side) => !wayOf(torn).down.includes(side)) : [-1, 1]);

const HOW = {
  temple: {
    [WORN]: { seed: 3, low: 0.96, high: 1.1, bare: 0.42, dent: 0.006 },
    [CRUMBLING]: { seed: 4, low: 0.42, high: 1.02, grain: 1.1, jag: 0.12, bare: 0.72, dent: 0.014 },
    [RUINED]: { seed: 6, low: 0.1, high: 0.62, grain: 1.2, jag: 0.1, bare: 1, dent: 0.02 },
  },
  fort: {
    [WORN]: { seed: 2, low: 0.86, high: 1.08, grain: 3, jag: 0.04, bare: 0.35, raw: new Color("#b98a55") },
    [CRUMBLING]: { seed: 5, low: 0.3, high: 0.95, jag: 0.06, bare: 0.7, raw: new Color("#b98a55") },
    [RUINED]: { seed: 7, low: 0.1, high: 0.5, jag: 0.04, bare: 1, dent: 0.03, raw: new Color("#b98a55") },
  },
};

const together = (parts) => mergeGeometries(parts.map(plain));

function temple(stage, torn) {
  const how = asTorn(HOW.temple[stage], torn);
  const front = breakDown(pylon(0.8, false, towersLeft(torn)), { ...how, finer: 0.16 }).shape.translate(
    0,
    0,
    0.5,
  );
  const hall = breakDown(columnHall(4, 1.4), { ...how, seed: how.seed + 1, finer: 0.2 }).shape.translate(
    0,
    0,
    -0.6,
  );
  return [
    front,
    hall,
    ...towersDown(0.8, 0.5, torn),
    ...(stage > WORN || torn
      ? rubble(stage, 14 * stage, [0.7, 1.75], STONES, { size: 0.13, squeeze: 0.85 })
      : []),
    ...drifts(
      [
        [-1.3, 0.75, 0.5, 0.09, 0.32],
        [1.25, -0.9, 0.45, 0.1, 0.5],
        [-1.05, -0.5, 0.75, 0.24, 0.95],
        [0.75, 0.25, 0.8, 0.2, 0.5],
        [0.2, -1, 1, 0.3, 0.55],
      ].slice(0, stage === WORN ? 2 : stage === CRUMBLING ? 3 : 5),
    ),
  ];
}

// The same, for the greater one. Its towers are thicker, so more of them is left.
function greaterTemple(stage, torn) {
  const how = asTorn(HOW.temple[stage], torn);
  const front = () => greaterFront(towersLeft(torn));
  const parts = { front, court: greaterCourt, inner: greaterInner, hall: greaterHall };
  const deep = stage === WORN ? 0 : 1;
  const needle = (side) =>
    breakDown(obelisk(1.5), {
      ...asTorn({ seed: 4 + side, jag: 0.1, bare: 0.4, grain: 0.4, raw: new Color("#a8705a") }, torn),
      low: deep ? 0.24 : 0.9,
      high: deep ? (stage === CRUMBLING && side < 0 ? 0.9 : 0.3) : 0.95,
      finer: 0.2,
    }).shape.translate(side * 0.82, 0, GREATER.front[1] + 0.95);
  return [
    ...Object.entries(parts).map(([name, shape], i) =>
      breakDown(shape(), { ...how, seed: how.seed + i, finer: 0.2 }).shape.translate(
        GREATER[name][0],
        0,
        GREATER[name][1],
      ),
    ),
    needle(-1),
    needle(1),
    ...towersDown(1.08, GREATER.front[1], torn),
    ...(stage > WORN || torn
      ? rubble(stage, 20 * stage, [1, 2.4], STONES, { size: 0.15, squeeze: 0.95 })
      : []),
    ...drifts(
      [
        [-1.75, 1.35, 0.6, 0.1, 0.36],
        [1.5, -1.9, 0.6, 0.12, 0.6],
        [-1.4, -1.5, 0.9, 0.28, 1.1],
        [0.9, 0.3, 0.9, 0.22, 0.6],
        [0.1, -2.2, 1.3, 0.34, 0.6],
      ].slice(0, stage === WORN ? 2 : stage === CRUMBLING ? 3 : 5),
    ),
  ];
}

// The white casing goes first, because it's the best stone and the easiest to carry off. It stays longest high up, where nobody
// can reach it. Then the rows behind it slide.
function pyramid(stage, torn) {
  if (stage === WORN) {
    return [
      breakDown(
        smoothPyramid(1.78, 2.35, "", 0, (up) => 0.3 + up * 0.06, 4),
        {
          seed: 3,
          low: 0.93,
          high: 0.99,
          grain: 1.5,
          bare: 0.5,
          dent: 0.008,
          finer: 0.22,
        },
      ).shape,
      ...rubble(1, 14, [1.35, 1.7], STONES, { size: 0.09 }),
      ...drifts([[-1.1, 0.8, 0.6, 0.1]]),
    ];
  }
  const ruined = stage === RUINED;
  const how = ruined
    ? { seed: 8, low: 0.55, high: 0.98, grain: 1.3, jag: 0.1, bare: 0.9, dent: 0.012 }
    : { seed: 5, low: 0.8, high: 1.02, grain: 2.6, jag: 0.1, bare: 0.3, dent: 0.014 };
  const heap = ruined
    ? smoothPyramid(1.25, 2.5, "", 0, () => 0.75)
    : smoothPyramid(1.78, 2.35, "", 0, (up) => (up > 0.62 ? 0.3 : 0.72), 6);
  const hill = breakDown(heap, { ...asTorn(how, torn), finer: 0.17, scatterOut: 0.9 }).shape;
  return [
    hill,
    ...rubble(stage, ruined ? 90 : 40, [ruined ? 0.6 : 1.2, 1.95], STONES, { size: 0.14 }),
    ...drifts(
      [
        [-1.15, 0.7, 0.9, 0.24],
        [1.1, -0.6, 0.85, 0.26],
        [0.5, 1.15, 1.1, 0.3, 0.6],
        [-0.6, -1.1, 1.1, 0.34, 0.7],
      ].slice(0, stage === CRUMBLING ? 2 : 4),
    ),
  ];
}

// Granite lasts, so what goes wrong is the ground under it. One leans, and then it falls and breaks where it lands.
// Enemies pull them over whole, and each breaks where it comes down.
function obelisks(stage, torn) {
  if (torn) {
    const standing = [-1, 1].filter((side) => !(torn % 3 === 0 || (torn % 3 === 1) === side < 0));
    return [
      ...[-1, 1].flatMap((side) =>
        standing.includes(side)
          ? [
              breakDown(obelisk(2), {
                ...asTorn({ seed: 4, high: 0.5, jag: 0.12, bare: 0.4 }, torn),
                low: 0.28,
                finer: 0.2,
                raw: new Color("#a8705a"),
              }).shape.translate(side * 0.5, 0, 0),
            ]
          : comesDown(obelisk(2).translate(side * 0.5, 0, 0), {
              seed: torn * 11 + side,
              pieces: 8,
              raw: new Color("#a8705a"),
              ways: [0, side * 1.2, side * 1.9],
            }),
      ),
      ...rubble(stage, 10 * stage, [0.5, 1.2], GRANITE, { size: 0.09 }),
      ...drifts([[-0.45, 0.15, 0.55, 0.13]]),
    ];
  }
  const one = (more) =>
    breakDown(obelisk(2), { finer: 0.2, grain: 0.4, raw: new Color("#a8705a"), ...asTorn(more, torn) }).shape;
  const foot = one({
    seed: 4,
    low: stage === RUINED ? 0.26 : 0.8,
    high: stage === RUINED ? 0.3 : 0.84,
    jag: 0.12,
    bare: 0.4,
  });
  if (stage === WORN) {
    return [
      one({ seed: 2, low: 0.94, high: 0.95, jag: 0.02, bare: 0.3 }).translate(-0.5, 0, 0),
      placeShape(one({ seed: 3, low: 0.92, high: 0.93, jag: 0.03, bare: 0.35 }), 0.5, 0, 0, 0, 0, -0.035),
      ...drifts([[0.6, 0.2, 0.45, 0.09]]),
    ];
  }
  const lying = [0, 1, 2].map((i) => {
    const width = 0.2 - i * 0.026;
    const block = breakDown(box(width, 0.52, width, "#b97f66"), {
      seed: 11 + i,
      low: 0.9,
      high: 1,
      jag: 0.12,
      bare: 0.4,
      finer: 0.1,
      dent: 0.02,
      keep: 0,
      raw: new Color("#a8705a"),
    }).shape;
    return placeShape(
      block,
      0.62 + i * 0.6,
      0.09,
      0.12 + i * 0.13,
      0.1 * i,
      i * 0.32 - 0.1,
      -Math.PI / 2 + 0.06,
    );
  });
  return [
    placeShape(foot, -0.5, 0, 0, 0, 0, stage === CRUMBLING ? 0.13 : 0.05),
    one({ seed: 6, low: 0.15, high: 0.2, jag: 0.12, bare: 0.4 }).translate(0.5, 0, 0),
    ...lying,
    ...rubble(stage, 10 * stage, [0.5, 1.2], GRANITE, { size: 0.09 }),
    ...drifts(
      [
        [-0.45, 0.15, 0.55, 0.13],
        [1.1, 0.1, 0.7, 0.12, 0.4],
        [0.3, -0.25, 0.9, 0.17, 0.5],
        [1.6, 0.4, 0.6, 0.14],
      ].slice(0, stage === CRUMBLING ? 1 : 4),
    ),
  ];
}

// Mud brick melts back into mud wherever rain or the river gets at it.
function fort(stage, torn, walls) {
  return [
    breakDown(walls, { finer: 0.16, ...asTorn(HOW.fort[stage], torn) }).shape,
    ...(stage > WORN ? rubble(stage, 16 * stage, [0.7, 1.5], MUD, { size: 0.12 }) : []),
    ...drifts(
      [
        [-1, 0.6, 0.45, 0.13],
        [0.95, -0.55, 0.6, 0.22],
        [0.1, 0.95, 0.9, 0.24, 0.4],
        [-0.3, -0.2, 0.8, 0.18],
      ].slice(0, stage === WORN ? 1 : stage === CRUMBLING ? 2 : 4),
    ),
  ];
}

// The river takes the wooden landing plank by plank, and washes out the ground behind the stones.
function quay(stage, torn) {
  const wood = torn ? "#3a2a1f" : ["", "#9a7a50", "#836642", "#6d5539"][stage];
  const stones = Array.from({ length: 8 }, (_, i) => {
    const slip = (((i * 37) % 11) / 11) * (stage - 1);
    return placeShape(
      box(0.245, 0.16, 0.5, i % 2 ? "#c2a67a" : "#b3966a"),
      -0.875 + i * 0.25,
      0.06 - slip * 0.07,
      -0.1 + slip * 0.16,
      slip * 0.28,
      (slip - 0.4) * 0.3 * (stage - 1),
      (((i * 53) % 7) / 7 - 0.5) * 0.3 * (stage - 1),
    );
  });
  const planks = Array.from({ length: 7 }, (_, i) =>
    (i * 5 + 2) % 7 < [0, 6, 3, 0][stage]
      ? [
          placeShape(
            box(0.115, 0.1, 0.95, wood),
            -0.18 + i * 0.128,
            0.08 - (i % 3) * 0.02 * stage,
            0.5,
            (i % 2) * 0.05 * stage,
            0.03 * i,
          ),
        ]
      : [],
  ).flat();
  const posts = [0, 1, 2, 3].flatMap((i) =>
    stage === RUINED && i === 2
      ? []
      : [
          placeShape(
            cylinder(0.05, 0.05, 0.44 - i * 0.03 * stage, wood, 0, 0, 0, 6),
            -0.2 + i * 0.27,
            -0.12,
            0.96,
            0.14 * (stage - 1) * (i % 2 ? 1 : -0.6),
            0,
            0.16 * (stage - 1) * (i % 2 ? -1 : 0.7),
          ),
        ],
  );
  return [
    ...stones,
    ...planks,
    ...posts,
    ...(stage > WORN ? rubble(stage, 7 * stage, [0.3, 1.1], STONES, { size: 0.09, squeeze: 0.4 }) : []),
    ...drifts(
      stage === RUINED
        ? [
            [-0.6, -0.3, 0.7, 0.2, 0.35],
            [0.5, -0.35, 0.8, 0.24, 0.35],
          ]
        : stage === CRUMBLING
          ? [[0.6, -0.35, 0.5, 0.18, 0.25]]
          : [],
    ),
  ];
}

const known = {};
// What each is made of, if it isn't plaster and brick.
const LOOKS = { pyramid: cutStone };
const BUILDERS = { temple, greaterTemple, pyramid, obelisks, quay, fort };
const wallsOf = (type, whole) => (type === "fort" ? plain(whole.children[0].geometry) : null);

/** `whole` is the finished model, for the ones that are broken straight from it. */
export function brokenMonument(type, stage, torn, whole) {
  const group = new Group();
  const key = type + stage + "," + (torn || 0);
  if (!known[key]) {
    heaps = [];
    const shape = together(BUILDERS[type](stage, torn, wallsOf(type, whole)));
    known[key] = { shape, heaps };
  }
  addMesh(known[key].shape, LOOKS[type] ?? builtMaterial, 0, 0.05, 0, 0, group);
  group.userData.heaps = known[key].heaps;
  return group;
}

/**
 * The same, while its towers are still coming down: `model` is what is left standing, `pieces` is what falls, and `step` lets it
 * fall for so many seconds and says whether it all lies still. Nothing, if it breaks where it stands.
 */
export function breakingMonument(type, stage, torn, whole) {
  watched = [];
  const parts = BUILDERS[type](stage, torn, wallsOf(type, whole));
  const falls = watched;
  watched = null;
  if (!falls.length) {
    return null;
  }
  const model = new Group();
  addMesh(together(parts), builtMaterial, 0, 0.05, 0, 0, model);
  const pieces = new Group();
  for (const { fall, z } of falls) {
    const loose = fall.group(builtMaterial);
    loose.position.set(0, 0.05, z);
    pieces.add(loose);
  }
  return {
    model,
    pieces,
    step(seconds) {
      falls.forEach(({ fall }) => fall.step(seconds));
      return falls.every(({ fall }) => fall.done);
    },
  };
}
