// The people who make linen, on the bank beside their own city. Each month of a season has its own work: the flax is pulled,
// it soaks and is beaten and spun, it's woven, and the cloth whitens in the sun, is folded and tied (packing.js), and goes down to a boat.
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { at, bankWork, put, work } from "./bank-work.js";
import { foldCloth, loadTheBoat } from "./packing.js";
import { BUNDLE_TAKES, BUNDLES } from "./packing-times.js";
import { workAt } from "./river-clock.js";
import { drawCarrier, landShows, peopleShow } from "./river-people.js";
import { fallen } from "./strokes.js";

const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const COLUMNS = 7;
const PLANTS = 28;
const weavers = bankWork("looms", [-5.6, -6.6, -7.6, -8.6, -3.9, 8.2, 9.2, 10.2]);

const plantAt = (i) => [-1.2 + (i % COLUMNS) * 0.38, -0.55 + Math.floor(i / COLUMNS) * 0.4];

function sheaves(place, count) {
  for (let i = 0; i < count; i++) {
    put("flaxSheaf", place, -1.15 + (i % 6) * 0.24, 1.05 + Math.floor(i / 6) * 0.24, i * 1.7);
  }
}

// Row by row, away from the river. It's pulled up by the roots, so nothing is left standing.
function pullFlax(place, number, time, done) {
  const pulled = Math.floor(done * PLANTS);
  for (let i = 0; i < PLANTS; i++) {
    const [along, away] = plantAt(i);
    const down = fallen(((done * PLANTS - i - 1) * A_MONTH) / PLANTS);
    if (down) {
      const across = along + (unevenness(i, 1) - 0.5) * 0.08;
      put("flaxStanding", place, across, away, i * 1.9, down.size, 0.02, down.tilt);
    }
  }
  sheaves(place, Math.floor(done * 12));
  const beat = time * 3 + number;
  const [, row] = plantAt(Math.min(PLANTS - 1, pulled));
  for (const [i, column] of [pulled % COLUMNS, (pulled + 3) % COLUMNS, (pulled + 5) % COLUMNS].entries()) {
    work(place, -1.2 + column * 0.38, row - 0.26, [0, 1], "sickle", number + i, beat + i * 2, {
      of: "earth",
    });
  }
  drawCarrier(at(place, 0.2, row - 0.2), at(place, -0.4, 1.35), number + 3, time, "sheaf");
}

function soakAndSpin(place, number, time, done) {
  put("flaxPool", place, -0.7, -0.4);
  sheaves(place, Math.ceil((1 - done) * 12));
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
  drawCarrier(at(place, -0.6, 1.2), at(place, -0.65, 0.05), number + 5, time, "sheaf");
}

function weave(place, number, time, done) {
  const beat = time * 3 + number;
  for (let i = 0; i < 2; i++) {
    const along = -0.95 + i * 1.15;
    put("groundLoom", place, along, -0.45);
    work(place, along - 0.05, -0.05, [0, -1], "mould", number + i, beat + i * 2);
    put("standingLoom", place, along + 0.1, 0.5);
    work(place, along + 0.1, 0.82, [0, -1], "drill", number + 2 + i, beat + i * 3);
  }
  for (let i = 0; i < Math.floor(done * 5); i++) {
    put("linenBale", place, 1.25, -0.5 + (i % 3) * 0.26);
  }
  drawCarrier(at(place, 1.2, 1), at(place, 1.15, 0.35), number + 4, time, "basket");
}

const clothAt = (i) => [-0.75 + (i % 2) * 0.12, 0.95 - i * 0.32];

// One length after another is taken off the grass, folded and tied, and goes on board.
function whitenAndLoad(place, number, time, done, seconds) {
  const beat = time * 3 + number;
  const taken = seconds >= BUNDLES * BUNDLE_TAKES ? BUNDLES : Math.floor(seconds / BUNDLE_TAKES) + 1;
  for (let i = taken; i < BUNDLES; i++) {
    put("clothOnGrass", place, ...clothAt(i));
  }
  foldCloth(
    place,
    number,
    beat,
    seconds,
    clothAt(Math.min(BUNDLES, taken) - 1),
    clothAt(Math.min(BUNDLES - 1, taken)),
  );
  loadTheBoat(place, "linenBale", number + 3, beat, seconds, time);
  work(place, 1.35, 0.62, [-0.7, -1], "write", number + 2, beat);
}

const MONTHS_WORK = [pullFlax, soakAndSpin, weave, whitenAndLoad];

export function animateLinen(time) {
  weavers.places().forEach((place, index) => {
    if (!landShows(place.x) || !peopleShow(place.x, 6)) {
      return;
    }
    const { month, age } = workAt(place.x);
    const done = clamp(age / A_MONTH, 0.05, 1);
    MONTHS_WORK[month - 1](place, 2900 + index * 8, time + index * 7, done, age);
  });
}
