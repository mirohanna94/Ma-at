// The people who make papyrus, on the bank beside their own city. Each month of a season has its own work: the reeds are
// cut, the strips are laid and pressed, the sheets dry in the sun, and the rolls go down to a boat.
import { GOODS_BOAT_OUT, goodsBoat } from "./river-traffic.js";
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { at, bankOf, bankWork, HALF_WIDTH, put, work } from "./bank-work.js";
import { rollPapyrus, ROLLS_BY_SKILL, sheetAt } from "./papyrus-rolls.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, landShows, peopleShow, waterTop } from "./river-people.js";
import { childrenCopy, skillShown } from "./skill-shown.js";
import { fallen } from "./strokes.js";

const REEDS = 14;
const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const SECONDS_A_CLUMP = A_MONTH / REEDS;
const LONG_AGO = 2; // clumps
// By what they know: the clumps that they cut in a season, the bundles that come of them, the presses, and the sheets that they
// lay out. One in every so many of those is torn by the time that it's dry.
const BY_SKILL = [
  { reeds: 7, bundles: 3, presses: 2, sheets: 12, torn: 2 },
  { reeds: 9, bundles: 4, presses: 3, sheets: 12, torn: 4 },
  { reeds: 12, bundles: 6, presses: 4, sheets: 18, torn: 9 },
  { reeds: REEDS, bundles: 9, presses: 6, sheets: 24, torn: 0 },
];
const isTorn = (i, torn) => torn > 0 && i % torn === 1;
// How far along the river from the city's gate they may settle, best first. Gold and weapons are worked at 3.6 and 5.5.
const makers = bankWork("scrolls", [-5.6, -6.6, -7.6, -8.6, -3.9, 8.2, 9.2, 10.2]);

// The reeds stand in the shallows. `cut` is how many of the clumps are down, out of the `all` that they take, and what's left grows until the next flood.
function reedBed(place, cut, grown, time, all = REEDS) {
  for (let i = 0; i < REEDS; i++) {
    const x = place.x - HALF_WIDTH + 0.1 + (i % 7) * 0.4 + unevenness(i, 1) * 0.12;
    const away = riverHalfWidth(x) - 0.12 + Math.floor(i / 7) * 0.24 + unevenness(i, 2) * 0.08;
    const z = riverZ(x) + place.side * away;
    const y = Math.max(groundHeight(x, z), waterTop() - 0.12);
    const isCut = i < all && i < Math.floor(cut);
    if (isCut) {
      putThing("papyrusStubble", x, y + 0.05, z, i);
    }
    const down = fallen(isCut ? (cut - i - 1) * SECONDS_A_CLUMP : 0);
    if (down) {
      const sway = down.tilt || Math.sin(time * 1.1 + x * 2 + i) * 0.05;
      const { size } = down;
      const high = size * grown * (0.9 + unevenness(i, 3) * 0.25);
      putThing("papyrusReeds", x, y, z, i * 1.3, [size, high, size], sway);
    }
  }
}

function drawSheets(place, count, name) {
  for (let i = 0; i < count; i++) {
    const [along, away] = sheetAt(i);
    put(name(i), place, along, away, (unevenness(i, 4) - 0.5) * 0.16, 1.08);
  }
}

function bundles(place, count) {
  for (let i = 0; i < count; i++) {
    const row = i % 6 < 3 ? i % 6 : (i % 6) - 3 + 0.5;
    const level = Math.floor(i / 3) * 0.085;
    put("papyrusBundle", place, 0.7, -0.35 + (row - 1) * 0.17, 0, 1, 0.02 + level);
  }
}

function cutReeds(place, number, time, done, _, { step }) {
  const { reeds, bundles: most } = BY_SKILL[step];
  reedBed(place, done * reeds, 1, time, reeds);
  bundles(place, Math.floor(done * most));
  const beat = time * 3 + number;
  const next = Math.min(6, Math.floor(done * reeds) % 7);
  for (const [i, along] of [next * 0.4 - 1.15, ((next + 3) % 7) * 0.4 - 1.15].entries()) {
    const [x, z] = bankOf(place, along);
    drawAtWork(x, z, place.side > 0 ? Math.PI : 0, "sickle", number + i, beat + i * 2, { of: "reed" });
  }
  drawCarrier(bankOf(place, 0.2), at(place, 0.3, -0.35), number + 2, time, "sheaf");
  drawCarrier(bankOf(place, 1.1), at(place, 1.15, -0.2), number + 3, time + 4, "sheaf");
  work(place, 0.15, 0.55, [0.4, -1], "talk", number + 4, beat);
}

function layStrips(place, number, time, done, _, { step }) {
  const { reeds, bundles: most, presses } = BY_SKILL[step];
  reedBed(place, reeds + LONG_AGO, 1, time, reeds);
  bundles(place, Math.ceil((1 - done) * most));
  const beat = time * 3 + number;
  for (let i = 0; i < 2; i++) {
    put("papyrusTable", place, -0.95 + i * 0.85, -0.55);
    work(place, -0.95 + i * 0.85, -0.18, [0, -1], "mould", number + i, beat + i * 2);
  }
  for (let i = 0; i < Math.ceil(done * presses); i++) {
    put("papyrusPress", place, -1.05 + (i % 3) * 0.5, 0.45 + Math.floor(i / 3) * 0.42);
  }
  // One peels the stalks, and one beats the sheets flat.
  work(place, 0.72, 0.25, [0, -1], "stripStalk", number + 2, beat);
  work(place, 0.42, 0.62, [-1, 0], "maul", number + 3, beat + 3, { of: "reed" });
  drawCarrier(bankOf(place, 1.15), at(place, 1.1, 0.4), number + 4, time, "waterYoke");
}

function dryInTheSun(place, number, time, done, _, { step }) {
  const { reeds, sheets, torn } = BY_SKILL[step];
  reedBed(place, Math.max(4, reeds - 5), 0.55, time);
  const out = Math.ceil(clamp(done * 1.4, 0.1, 1) * sheets);
  const dry = Math.floor(clamp((done - 0.35) * 1.6, 0, 1) * sheets);
  drawSheets(place, out, (i) =>
    i >= dry ? "papyrusSheetWet" : isTorn(i, torn) ? "papyrusSheetTorn" : "papyrusSheet",
  );
  const beat = time * 3 + number;
  const [along, away] = sheetAt(Math.min(sheets - 1, out));
  work(place, along, away + 0.32, [0, -1], "mould", number, beat);
  const [turned, turnedAway] = sheetAt((Math.floor(time / 9) * 5) % out);
  work(place, turned + 0.2, turnedAway + 0.2, [-0.3, -1], "mould", number + 1, beat + 2);
  work(place, -1.25, 0.95, [1, -0.5], "sit", number + 2, beat);
  drawCarrier(at(place, 1.2, 0.9), at(place, 0.9, -0.85), number + 3, time, "basket");
}

// What was torn is thrown on a heap, where the children can have it.
function tornHeap(place, { sheets, torn }) {
  const many = torn ? Math.round(sheets / torn) : 0;
  for (let i = 0; i < many; i++) {
    const [across, away] = [-1.2 + (i % 3) * 0.09, 0.42 + (i % 2) * 0.1];
    put("papyrusSheetTorn", place, across, away, i * 1.3, 0.95, 0.02 + i * 0.016);
  }
}

function rollAndLoad(place, number, time, done, seconds, { step }) {
  reedBed(place, 0, 0.8, time);
  tornHeap(place, BY_SKILL[step]);
  rollPapyrus(place, number, seconds, time, ROLLS_BY_SKILL[step]);
  work(place, 1.3, 0.5, [-0.9, 0.2], "write", number + 2, time * 3 + number);
}

const MONTHS_WORK = [cutReeds, layStrips, dryInTheSun, rollAndLoad];

export function animatePapyrus(time) {
  makers.places().forEach((place, index) => {
    if (!landShows(place.x) || !peopleShow(place.x, 6)) {
      return;
    }
    const { month, age } = workAt(place.x);
    const done = clamp(age / A_MONTH, 0.05, 1);
    const skill = skillShown(place);
    MONTHS_WORK[month - 1](place, 2600 + index * 8, time * skill.pace + index * 7, done, age, skill);
    childrenCopy(place, skill, { from: [-1.15, 1.42], thing: "papyrusSheetTorn" }, time);
  });
}
