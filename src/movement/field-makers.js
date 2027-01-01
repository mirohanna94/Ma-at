// The families who make the fields beside a canal, one after another (src/canals/making-fields.js). They turn the earth and
// build up its little walls, carry water to it from the canal, and sow it. Nothing turns green where nobody has worked.
import { canalRuns, canalsWithFields, housesAlong } from "../art/canals.js";
import { drawSmall } from "../art/small-scenes.js";
import { nextPlot, toMake, TURNED, WATERED, workOn } from "../canals/making-fields.js";
import { canalToOpen } from "../canals/opening-fields.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { state } from "../rules/state.js";
import { crewsMakeFields, spotIn, SPOTS } from "./crews-in-fields.js";
import { turnBetween } from "./noticing.js";
import { drawAtWork, drawWalking, peopleShow } from "./river-people.js";

const NUMBERS = 53000;
const FAMILIES = 4; // for each canal, half of them on either side
const HANDS = 4;
const PACE = 0.5;
const SIZE = 0.44;
const TENDS = 14; // seconds that they stay at a field that is finished
const families = {}; // by canal

function newFamily(canal, id, index) {
  const way = index % 2 ? 1 : -1;
  const mine = canal.plots.filter((plot) => plot.way === way && !plot.built);
  const made = mine.filter((plot) => plot.stage >= 1);
  const start = made[Math.floor(unevenness(index, 4) * made.length)] ?? mine[0];
  if (!start) {
    return null;
  }
  const first = NUMBERS + Object.keys(families).length * 40 + index * HANDS;
  const people = SPOTS.map((_, i) => {
    const [x, z] = spotIn(canal, start, i);
    return { x, z, i, number: first + i, turn: i * 1.7, walked: 0, since: i * 0.4 };
  });
  return { way, index, id, people, at: start, stays: TENDS * unevenness(index, 8), round: index };
}

// Where a canal bends, the straight way can lead through the water, so they turn aside and walk along the bank.
const TURNS = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2, -2];
function wayRound({ x, z, heads }, step) {
  const ahead = step + 0.1;
  const wet = (turn) =>
    canalRuns(x + Math.sin(heads + turn) * ahead, z + Math.cos(heads + turn) * ahead, 0.36);
  return canalRuns(x, z, 0.36) ? 0 : (TURNS.find((turn) => !wet(turn)) ?? 0);
}

function walksTo(one, [toX, toZ], seconds) {
  const far = Math.hypot(toX - one.x, toZ - one.z);
  one.walks = far > 0.03;
  if (one.walks) {
    const step = Math.min(far, seconds * PACE);
    one.heads = Math.atan2(toX - one.x, toZ - one.z);
    one.heads += wayRound(one, step);
    one.x += Math.sin(one.heads) * step;
    one.z += Math.cos(one.heads) * step;
    one.walked += step;
    one.since = 0;
  } else {
    one.since += seconds;
  }
  return !one.walks;
}

function drawOne(one, { does, load, faces, of, low }, seconds, time, shows) {
  one.turn = turnBetween(one.turn, one.walks ? one.heads : faces, clamp(seconds * 8, 0, 1));
  if (!shows) {
    return;
  }
  const { x, z, turn, number } = one;
  if (one.walks) {
    drawWalking(x, z, turn, one.walked, number, {
      load,
      amount: 0.9,
      group: number,
      beat: time * 3 + number,
      keeps: canalRuns(x, z, 0.95), // at the water there's no room to step aside
    });
  } else if (low !== undefined) {
    drawAtWork(x, z, turn, "putDown:basket:0", number, low, { still: true });
  } else {
    drawAtWork(x, z, turn, does, number, time * 3 + number * 1.7, { eases: true, still: true, of });
  }
}

// Beside each other at the water, but never in it, whichever way the canal runs there.
function atBank({ bank: [x, z], ahead }, along) {
  const spots = [ahead, [-ahead[1], ahead[0]]].map(([dx, dz]) => [x + along * dx, z + along * dz]);
  return spots.find((spot) => !canalRuns(...spot, 0.42)) ?? [x, z];
}

const HOE = { does: "hoe", of: "earth" };
function works(canal, family, seconds, time, shows, making) {
  const { at: plot, people, round } = family;
  const { stage } = plot;
  const thirsty = making && stage >= TURNED && stage < WATERED;
  let there = 0;
  for (const one of people) {
    const { i } = one;
    const [x, z] = spotIn(canal, plot, i, round);
    const inwards = Math.atan2(plot.x - x, plot.z - z);
    let goal = [x, z];
    let look = { ...HOE, faces: inwards };
    if (i > 1 && (thirsty || (one.fetches && !one.back))) {
      // To the canal with empty jars, and back with full ones.
      goal = one.back ? goal : atBank(plot, (i - 2.5) * 0.3);
      const toWater = Math.atan2(plot.bank[0] - plot.x, plot.bank[1] - plot.z);
      look = { does: "watch", load: "waterYoke", faces: one.back ? inwards : toWater };
      one.fetches = true;
    } else if (making && stage < TURNED && i === 3) {
      look = { does: "maul", of: "earth", faces: inwards };
    } else if (making && stage >= WATERED && i < 2) {
      // Bends down with the basket for every handful.
      look = { load: "basket", faces: inwards, low: 0.3 - 0.3 * Math.cos(one.since * 2.6) };
    } else if (!making && state.season === 2 && i < 3) {
      look = { does: "sickle", faces: inwards };
    }
    const arrived = walksTo(one, goal, seconds);
    if (arrived && one.fetches && one.since > 1.4) {
      one.back = !one.back;
      one.since = 0;
      one.fetches = thirsty || one.back;
    }
    there += arrived || one.fetches ? 1 : 0;
    drawOne(one, look, seconds, time, shows);
  }
  return there >= 3;
}

function lives(canal, family, waiting, seconds, time) {
  const { at: plot } = family;
  const shows = peopleShow(plot.x, 4, plot.z);
  const making = plot.taken === family;
  const there = works(canal, family, seconds, time, shows, making);
  if (making) {
    if (there) {
      workOn(plot, seconds, waiting.length);
    }
    if (plot.stage < 1 && !plot.built) {
      return;
    }
    plot.taken = undefined;
    family.stays = waiting.length > 1 ? 0 : TENDS;
  }
  if (plot.built) {
    family.stays = -1;
  }
  family.stays -= there ? seconds : 0;
  const next = nextPlot(waiting, family.way, plot);
  if (next && (family.stays < 0 || !making)) {
    next.taken = family;
    family.at = next;
    family.round++;
  } else if (family.stays < 0) {
    // Nothing to make, so they look after one of the fields nearby.
    const near = canal.plots.filter(
      (one) =>
        one !== plot &&
        one.stage >= 1 &&
        !one.built &&
        one.way === family.way &&
        Math.hypot(one.x - plot.x, one.z - plot.z) < 3,
    );
    family.at = near[Math.floor(unevenness(family.round, family.index) * near.length)] ?? plot;
    family.stays = TENDS;
    family.round++;
  }
}

export function animateFieldMakers(seconds, time) {
  for (const canal of canalsWithFields()) {
    const { id, road, plots, share } = canal;
    if (families[id]?.road !== road) {
      families[id] = { road, all: [], houses: housesAlong(id) };
      plots.forEach((plot) => (plot.taken = undefined));
    }
    const { all, houses } = families[id];
    const land = { plots, houses };
    const waiting = toMake(plots, share);
    if (road === canalToOpen()) {
      crewsMakeFields(canal, houses, waiting, seconds);
    }
    for (
      let index = all.length;
      index < FAMILIES && plots.some((plot) => plot.stage >= 1 || waiting.length);
      index++
    ) {
      all.push(newFamily(land, id, index));
    }
    drawSmall(() => {
      all.forEach((family) => family && lives(land, family, waiting, seconds, time));
    }, SIZE);
  }
}
