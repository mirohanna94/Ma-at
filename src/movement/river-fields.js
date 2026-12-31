// The strips of black land beside the river. After the flood they are ploughed and sown furrow by furrow, a quarter of
// each strip a month. In the harvest they are cut in the same way, and nothing is left but stubble and sheaves.
import { canalRuns } from "../art/canals.js";
import { groundHeight } from "../art/ground.js";
import { cityCovers } from "../art/great-city.js";
import { drawScene } from "../art/small-scenes.js";
import { putThing, putWalking } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { PLOT_DEPTH, PLOT_LENGTH, PLOT_START, PLOTS } from "../map/river-life-spots.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { MONTHS } from "../rules/time.js";
import { workAt } from "./river-clock.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { drawAtWork, drawWalking, landShows, peopleShow } from "./river-people.js";
import { fallen } from "./strokes.js";

const FURROWS = 16;
const FURROWS_A_MONTH = FURROWS / MONTHS;
const SECONDS_A_FURROW = 9;
const BANDS = MONTHS;
const TUFTS = 7;
const SECONDS_A_TUFT = 6;
const GRASS_TOP = 0.09;
const topAt = (x, z) => Math.max(GRASS_TOP, groundHeight(x, z) + 0.03); // the ground of a city lies higher
const BESIDE_THE_CITY = 0.05; // where its houses have reached, nobody ploughs
const SECONDS_TO_EAT = 7; // that a goat needs for a tuft of stubble
const GOAT_WAITS = 5;
const CARRIED_AFTER = 15; // seconds that a sheaf lies where it was bound
const COW_LENGTH = 0.3;

// From the bank inwards, a share of the strip from 0 to 1.
function inPlot(plot, along, share) {
  const x = plot.x + along;
  return [x, riverZ(x) + plot.side * (riverHalfWidth(x) + PLOT_START + share * PLOT_DEPTH)];
}

const slope = (x) => riverZ(x + 0.5) - riverZ(x - 0.5);
const alongRiver = (x) => -Math.atan2(slope(x), 1);

// A farm works its own strip as long as people live there. The others are worked when there are people to spare.
export function plotIsWorked(plot, busy) {
  if (plot.farm) {
    const { idle } = landMemory().farms[plot.farm.field];
    if (idle[plot.farm.index] !== undefined) {
      return idle[plot.farm.index] < 1;
    }
  }
  return plot.chance < busy * 0.92 && !state.cities.every((city) => city.dead);
}

function drawFurrows(plot, count, lastLength, lastStart) {
  for (let i = 0; i < Math.min(FURROWS, count + 1); i++) {
    const length = i < count ? PLOT_LENGTH - 0.1 : lastLength;
    if (length < 0.02) {
      continue;
    }
    const middle = i < count ? 0 : lastStart + (Math.sign(-lastStart) * length) / 2;
    const [x, z] = inPlot(plot, middle, (i + 0.5) / FURROWS);
    putThing("furrow", x, topAt(x, z) - 0.02, z, alongRiver(x), [length, 1, 1]);
  }
}

function drawSprouts(plot, month, share) {
  for (let band = 0; band < month - 1; band++) {
    const height = clamp(0.18 + (month - 2 - band + share) * 0.2, 0, 0.75);
    for (let i = 0; i < TUFTS; i++) {
      const chance = unevenness(plot.x + i, band);
      const [x, z] = inPlot(
        plot,
        ((i + 0.5) / TUFTS - 0.5) * (PLOT_LENGTH - 0.14),
        (band + 0.3 + chance * 0.4) / BANDS,
      );
      putThing("wheatGreen", x, topAt(x, z), z, chance * 6, [0.6, height, 0.6]);
    }
  }
}

function ploughAndSow(plot, index, { month, age }, time) {
  const passes = age / SECONDS_A_FURROW + plot.chance * 0.8;
  const newFurrows = Math.min(FURROWS_A_MONTH, passes);
  // When the month's furrows are done they go over them again, to cover the seed.
  const furrow = (month - 1) * FURROWS_A_MONTH + (Math.floor(passes) % FURROWS_A_MONTH);
  const share = passes % 1;
  const ahead = Math.floor(passes) % 2 ? -1 : 1;
  const start = (-ahead * PLOT_LENGTH) / 2;
  const along = start + ahead * share * PLOT_LENGTH;
  const breaking = newFurrows < FURROWS_A_MONTH;
  drawFurrows(
    plot,
    (month - 1) * FURROWS_A_MONTH + Math.floor(newFurrows),
    breaking ? share * (PLOT_LENGTH - 0.1) : 0,
    start,
  );
  drawSprouts(plot, month, clamp(age / 60, 0, 1));
  if (!peopleShow(plot.x)) {
    return;
  }
  const number = 700 + index * 4;
  const beat = time * 3 + number;
  const [x, z] = inPlot(plot, along, (furrow + 0.5) / FURROWS);
  const turn = Math.atan2(ahead, ahead * slope(x));
  if (plot.chance < 0.5) {
    const walked = share * PLOT_LENGTH;
    const heading = alongRiver(x) + (ahead < 0 ? Math.PI : 0);
    for (const side of [-0.1, 0.1]) {
      const [cowX, cowZ] = inPlot(plot, along + ahead * (0.42 + COW_LENGTH / 2), (furrow + 0.5) / FURROWS);
      const step = Math.abs(Math.sin(walked * 14 + side * 9)) * 0.012;
      putWalking("cow", cowX, topAt(cowX, cowZ) + step, cowZ + side, heading, walked + side, 0.95);
    }
    putThing("plough", x + ahead * 0.16, topAt(x, z), z, heading);
    drawWalking(x - ahead * 0.16, z, turn, walked, number, { load: "plough", y: topAt(x, z) });
    const [sowerX, sowerZ] = inPlot(plot, along - ahead * 0.72, (furrow - 1.4) / FURROWS);
    if (Math.abs(sowerX - plot.x) < PLOT_LENGTH / 2 + 0.2) {
      drawWalking(sowerX, sowerZ, turn, walked, number + 1, {
        load: "seedBag",
        y: topAt(sowerX, sowerZ),
        beat: time * 3,
        group: number + 1,
      });
    }
  } else {
    // Those without cows turn the ground with hoes, side by side.
    for (const [who, offset] of [-0.5, 0.05, 0.6].entries()) {
      const spot = offset + Math.sin(age * 0.05 + who) * 0.12;
      const [hoerX, hoerZ] = inPlot(plot, spot, (furrow + 1.8) / FURROWS + (who === 1 ? 0.06 : 0));
      drawAtWork(hoerX, hoerZ, plot.side > 0 ? Math.PI : 0, "hoe", number + who, beat + who * 2.1, {
        y: topAt(hoerX, hoerZ),
      });
    }
    const [sowerX, sowerZ] = inPlot(plot, along * 0.9, Math.max(0.02, (furrow - 2) / FURROWS));
    drawWalking(sowerX, sowerZ, turn, share * PLOT_LENGTH, number + 3, {
      load: "seedBag",
      y: topAt(sowerX, sowerZ),
      beat,
      group: number + 3,
    });
  }
}

// What was cut last month is eaten tuft by tuft, by a goat that works its way along. The older stubble is gone.
function goatOnStubble(plot, index, row, age, time) {
  const eaten = Math.max(0, (age - GOAT_WAITS - plot.chance * 6) / SECONDS_TO_EAT);
  const along = (i) => ((i + 0.5) / TUFTS - 0.5) * (PLOT_LENGTH - 0.14);
  for (let i = Math.floor(eaten); i < TUFTS && row >= 0; i++) {
    const [x, z] = inPlot(plot, along(i), (row + 0.5) / BANDS);
    const left = clamp(i + 1 - eaten, 0.01, 1);
    putThing("stubble", x, topAt(x, z) - 0.02, z, i, [left, left, left]);
  }
  // It waits at the road, eats its way along with a few steps between, and goes back to the road.
  const now = Math.min(TUFTS - 1, eaten);
  const tuft = Math.floor(now);
  const moves = clamp((now - tuft - 0.8) * 5, 0, 1);
  const comes = clamp((age - plot.chance * 6) / GOAT_WAITS, 0, 1);
  const leaves = clamp(eaten - TUFTS, 0, 1);
  const inside = row < 0 ? 0 : comes * (1 - leaves);
  const [roadX, roadZ] = inPlot(plot, along(0) - 0.4, 1.2);
  const [tuftX, tuftZ] = inPlot(plot, along(tuft + moves) - 0.17, (row + 0.5) / BANDS);
  const x = roadX + (tuftX - roadX) * inside;
  const z = roadZ + (tuftZ - roadZ) * inside;
  const walks = inside > 0 && inside < 1;
  const way = leaves ? -1 : 1;
  const turn = walks ? Math.atan2(-(tuftZ - roadZ) * way, (tuftX - roadX) * way) : alongRiver(x);
  const chewing = walks || moves ? 0 : Math.sin(time * 0.9 + index) * 0.12;
  putThing("goat", x, topAt(x, z), z, turn + chewing, 0.95);
}

function reap(plot, index, { month, age }, time) {
  const cutFor = age + plot.chance * 6;
  const reaped = Math.min(TUFTS, cutFor / SECONDS_A_TUFT);
  const band = month - 1;
  const ripe = 0.95 * (state.flood === "low" ? 0.7 : 1);
  for (let row = band; row < BANDS; row++) {
    for (let i = 0; i < TUFTS; i++) {
      const chance = unevenness(plot.x + i, row);
      const [x, z] = inPlot(
        plot,
        ((i + 0.5) / TUFTS - 0.5) * (PLOT_LENGTH - 0.14),
        (row + 0.3 + chance * 0.4) / BANDS,
      );
      if (row === band && i < reaped) {
        putThing("stubble", x, topAt(x, z) - 0.02, z, chance * 6);
        const down = fallen((reaped - i) * SECONDS_A_TUFT);
        if (down) {
          const { size, tilt } = down;
          const high = size * ripe * (0.9 + chance * 0.2);
          putThing("wheatRipe", x, topAt(x, z), z, chance * 6, [0.62 * size, high, 0.62 * size], tilt);
        }
        if (i % 2 === 0) {
          putThing(
            "sheaf",
            x + 0.08,
            topAt(x, z) - 0.01,
            z + 0.05,
            chance * 6,
            clamp((reaped - i - 0.4) * 2, 0.01, 1) *
              clamp(CARRIED_AFTER - (cutFor - (i + 1) * SECONDS_A_TUFT), 0.01, 1),
          );
        }
      } else {
        putThing("wheatRipe", x, topAt(x, z), z, chance * 6, [0.62, ripe * (0.9 + chance * 0.2), 0.62]);
      }
    }
  }
  goatOnStubble(plot, index, band - 1, age, time);
  // What has been carried off stands in a stack at the road until the donkeys fetch it.
  const [stackX, stackZ] = inPlot(plot, PLOT_LENGTH / 2 - 0.25, 1.12);
  const stacked = Math.min(6, Math.floor(age / 14) + 1);
  for (let i = 0; i < stacked; i++) {
    putThing(
      "sheaf",
      stackX + (i % 3) * 0.13,
      groundHeight(stackX, stackZ) + (i > 2 ? 0.12 : 0.02),
      stackZ,
      i,
      1.1,
    );
  }
  if (!peopleShow(plot.x)) {
    return;
  }
  const number = 700 + index * 4;
  const cutting = reaped < TUFTS;
  const front = ((reaped + 0.2) / TUFTS - 0.5) * (PLOT_LENGTH - 0.14);
  for (const who of [0, 1]) {
    // When the month's band is down they sit in what shade there is, or go over the ground for what was dropped.
    const along = cutting ? front - who * 0.28 : -0.45 + who * 0.5 + Math.sin(age * 0.06 + who * 2) * 0.25;
    const [x, z] = inPlot(plot, along, (band + 0.25 + who * 0.6) / BANDS);
    const job = cutting ? "sickle" : (who + index) % 3 ? "mould" : "sit";
    drawAtWork(x, z, Math.atan2(1, slope(x)), job, number + who, time * 3 + number + who * 2, {
      y: topAt(x, z),
    });
  }
  const [fromX, fromZ] = inPlot(plot, Math.min(front, 0.6) - 0.3, (band + 0.5) / BANDS);
  carrySheaf([fromX, fromZ], [stackX - 0.1, stackZ], number + 2, age);
}

function carrySheaf(from, to, number, age) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const round = (age * 0.42) / length + number * 0.37;
  const back = Math.floor(round) % 2 === 1;
  const share = back ? 1 - (round % 1) : round % 1;
  const way = back ? -1 : 1;
  drawWalking(
    from[0] + (to[0] - from[0]) * share,
    from[1] + (to[1] - from[1]) * share,
    Math.atan2((to[0] - from[0]) * way, (to[1] - from[1]) * way),
    (round % 1) * length,
    number,
    { load: back ? undefined : "sheaf", group: number },
  );
}

const COUNTRY_STRIP = 0.48;
// Four small fields lie where there was one.
const STRIPS = [
  [-0.48, -0.25],
  [0.48, -0.25],
  [-0.48, 0.25],
  [0.48, 0.25],
];

const HALF_A_STRIP = (PLOT_LENGTH * COUNTRY_STRIP) / 2;
const BESIDE_A_CANAL = 0.6; // from the middle of the water, so that they stay off its mud too

export function animatePlots(time, busy) {
  PLOTS.forEach((plot, index) => {
    if (!landShows(plot.x) || !plotIsWorked(plot, busy) || bankWorkStandsOn(plot.x, plot.side)) {
      return;
    }
    const work = workAt(plot.x);
    const middle = {
      x: plot.x,
      z: riverZ(plot.x) + plot.side * (riverHalfWidth(plot.x) + PLOT_START + PLOT_DEPTH / 2),
      side: plot.side,
    };
    if (cityCovers(middle.x, middle.z, BESIDE_THE_CITY)) {
      return;
    }
    drawScene(
      middle,
      (copy) => {
        const [along, away] = STRIPS[copy];
        const at = plot.x + along;
        const z = riverZ(at) + (middle.z - riverZ(plot.x)) + plot.side * away;
        // Nobody ploughs through a canal.
        if (canalRuns(at, z, HALF_A_STRIP + BESIDE_A_CANAL)) {
          return;
        }
        const number = index + copy * PLOTS.length;
        if (work.season === 1) {
          ploughAndSow(plot, number, work, time + copy * 3);
        } else if (work.season === 2) {
          reap(plot, number, work, time + copy * 3);
        }
      },
      STRIPS,
      COUNTRY_STRIP,
    );
  });
}
