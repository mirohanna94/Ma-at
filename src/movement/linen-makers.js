// The people who make linen, on the bank beside their own city. Each month of a season has its own work: the flax is pulled,
// it soaks and is beaten and spun, it's woven, and the cloth whitens in the sun, is folded and tied (packing.js), and goes down to a boat.
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { bankWork, put, work } from "./bank-work.js";
import { foldCloth } from "./packing.js";
import { BUNDLE_TAKES, BUNDLES } from "./packing-times.js";
import { workAt } from "./river-clock.js";
import { childrenCopy, skillShown } from "./skill-shown.js";
import { landShows, peopleShow } from "./river-people.js";
import { fallen } from "./strokes.js";
import { drawSupply, supply } from "./supplies.js";

const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const COLUMNS = 7;
const PLANTS = 28;
const weavers = bankWork("looms", [-5.6, -6.6, -7.6, -8.6, -3.9, 8.2, 9.2, 10.2]);

const plantAt = (i) => [-1.2 + (i % COLUMNS) * 0.38, -0.55 + Math.floor(i / COLUMNS) * 0.4];

// Each armful of flax is carried from the field to the heap, and in the next month from the heap to the pool.
const SHEAVES = 8;
const heapSpot = (n) => [-1.15 + (n % 4) * 0.26, 1.05 + Math.floor(n / 4) * 0.24, 0.02, { turn: n * 1.7 }];
const LIFTED = -0.12; // a sheaf is held about its middle
const ROW_OF = (n) => -0.55 + Math.floor(((n + 0.6) / SHEAVES) * (PLANTS / COLUMNS)) * 0.4;
const gathers = supply({
  ...{ thing: "flaxSheaf", count: SHEAVES, every: 7.3, starts: 1.5, lift: LIFTED, grows: true },
  waits: [0.1, 1.05],
  from: (n) => [-0.55 + (n % 3) * 0.2, ROW_OF(n), 0.02, { size: 0.05 }],
  near: (n) => [-0.55 + (n % 3) * 0.2, ROW_OF(n) + 0.32],
  to: heapSpot,
  beside: (n) => [heapSpot(n)[0], heapSpot(n)[1] - 0.3],
});
const intoThePool = (n) => [-0.95 + (n % 4) * 0.17, -0.5 + Math.floor(n / 4) * 0.16];
const soaks = supply({
  ...{ thing: "flaxSheaf", count: SHEAVES, every: 6.8, starts: 1, lift: LIFTED },
  waits: [-0.35, 0.95],
  from: heapSpot,
  near: (n) => [heapSpot(n)[0], heapSpot(n)[1] - 0.3],
  to: (n) => [...intoThePool(n), -0.02, { size: 0.55, tilt: 1.3 }],
  beside: (n) => [intoThePool(n)[0], 0.08],
});

// Cloth that is cut from the looms, and spread out on the grass a month later.
const LENGTHS = 3;
// How many bundles they fold by what they know, one every so many seconds, and how many of those already lie on the grass.
const CLOTH = [
  { bundles: 1, every: 30, onTheGrass: 1 },
  { bundles: 2, every: 26, onTheGrass: 1 },
  { bundles: 3, every: 19, onTheGrass: 1 },
  { bundles: BUNDLES, every: BUNDLE_TAKES, onTheGrass: BUNDLES - LENGTHS },
];
const FOLDED = [0.3, 0.05, 0.2];
const clothPile = (n) => [1.22, -0.5, 0.02 + n * 0.05, { size: FOLDED }];
const loomAt = (n) => [-0.95 + (n % 2) * 1.15, -0.45];
const cuts = CLOTH.map(({ bundles, onTheGrass }) =>
  supply({
    ...{
      thing: "looseCloth",
      count: Math.max(1, bundles - onTheGrass),
      every: 19,
      starts: 14,
      size: FOLDED,
      grows: true,
    },
    waits: [0.72, 0.1],
    from: (n) => [...loomAt(n), 0.06, { size: [0.5, 0.01, 0.34] }],
    near: (n) => [loomAt(n)[0] + 0.42, -0.2],
    to: clothPile,
    beside: () => [0.95, -0.35],
  }),
);

// Row by row, away from the river. It's pulled up by the roots, so nothing is left standing.
function pullFlax(place, number, time, done, seconds) {
  const pulled = Math.floor(done * PLANTS);
  for (let i = 0; i < PLANTS; i++) {
    const [along, away] = plantAt(i);
    const down = fallen(((done * PLANTS - i - 1) * A_MONTH) / PLANTS);
    if (down) {
      const across = along + (unevenness(i, 1) - 0.5) * 0.08;
      put("flaxStanding", place, across, away, i * 1.9, down.size, 0.02, down.tilt);
    }
  }
  const beat = time * 3 + number;
  const [, row] = plantAt(Math.min(PLANTS - 1, pulled));
  for (const [i, column] of [pulled % COLUMNS, (pulled + 3) % COLUMNS, (pulled + 5) % COLUMNS].entries()) {
    work(place, -1.2 + column * 0.38, row - 0.26, [0, 1], "sickle", number + i, beat + i * 2, {
      of: "earth",
    });
  }
  drawSupply(place, gathers, seconds, number + 3, { clock: beat });
}

function soakAndSpin(place, number, time, _, seconds) {
  put("flaxPool", place, -0.7, -0.4);
  const beat = time * 3 + number;
  work(place, -1.4, -0.4, [1, 0], "wash", number, beat);
  work(place, 0.35, -0.3, [0, -1], "maul", number + 1, beat + 2, { of: "straw" });
  put("linenPile", place, 0.35, -0.58);
  // They spin sitting in a half circle, so that they can talk.
  for (let i = 0; i < 3; i++) {
    const turn = -0.7 + i * 0.7;
    work(
      place,
      0.55 + Math.sin(turn) * 0.6,
      0.35 + Math.cos(turn) * 0.4,
      [-Math.sin(turn), -1],
      "sit",
      number + 2 + i,
      beat + i,
    );
  }
  drawSupply(place, soaks, seconds, number + 5, { clock: beat });
}

function weave(place, number, time, _, seconds, { step }) {
  const beat = time * 3 + number;
  for (let i = 0; i < 2; i++) {
    const along = -0.95 + i * 1.15;
    put("groundLoom", place, along, -0.45);
    work(place, along - 0.05, -0.05, [0, -1], "mould", number + i, beat + i * 2);
    put("standingLoom", place, along + 0.1, 0.5);
    work(place, along + 0.1, 0.82, [0, -1], "drill", number + 2 + i, beat + i * 3);
  }
  drawSupply(place, cuts[step], seconds, number + 4, { clock: beat });
}

const clothAt = (i) => [-0.75 + (i % 2) * 0.12, 0.95 - i * 0.32];

const spreads = CLOTH.map(({ bundles, every, onTheGrass }) =>
  supply({
    ...{ thing: "looseCloth", count: bundles - onTheGrass, every, starts: 1.5, size: FOLDED },
    waits: [0.42, -0.42],
    from: (n) => clothPile(bundles - onTheGrass - 1 - n),
    near: () => [0.95, -0.35],
    to: (n) => [...clothAt(n + onTheGrass), 0.02, { size: [1.15, 0.018, 0.24] }],
    beside: (n) => [clothAt(n + onTheGrass)[0] + 0.2, clothAt(n + onTheGrass)[1] - 0.3],
  }),
);

// One length after another is taken off the grass, folded and tied, and goes on board. Fresh ones are spread out to whiten.
function whitenAndLoad(place, number, time, _, seconds, { step }) {
  const { bundles, every, onTheGrass } = CLOTH[step];
  const beat = time * 3 + number;
  const taken = Math.floor(seconds / every) + 1;
  for (let i = taken; i < onTheGrass; i++) {
    put("clothOnGrass", place, ...clothAt(i));
  }
  const keeps = (n) => n + onTheGrass >= taken;
  drawSupply(place, spreads[step], seconds, number + 6, { clock: beat, keeps });
  foldCloth(place, number, beat, seconds, clothAt, time, CLOTH[step]);
  work(place, 1.42, 0.3, [-1, 0.3], "write", number + 2, beat);
}

const MONTHS_WORK = [pullFlax, soakAndSpin, weave, whitenAndLoad];

export function animateLinen(time) {
  weavers.places().forEach((place, index) => {
    if (!landShows(place.x) || !peopleShow(place.x, 6)) {
      return;
    }
    const { month, age } = workAt(place.x);
    const done = clamp(age / A_MONTH, 0.05, 1);
    const skill = skillShown(place);
    MONTHS_WORK[month - 1](place, 2900 + index * 8, time * skill.pace + index * 7, done, age, skill);
    childrenCopy(place, skill, { from: [-1.15, 1.42], thing: "childsWeaving" }, time);
  });
}
