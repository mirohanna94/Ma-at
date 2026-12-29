// Clearing the great fields after the reapers. A gleaner carries the sheaves to a stack beside the field, a child follows and
// picks up what was dropped, and goats eat the stubble. Every field has such a party on each bank of the river.
import { cropSpots } from "../art/fields.js";
import { groundHeight } from "../art/ground.js";
import { drawSmall } from "../art/small-scenes.js";
import { putThing, putWalking } from "../art/river-life-models.js";
import { plants } from "../art/seasons.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { freeLand } from "../map/land-spots.js";
import { state } from "../rules/state.js";
import { landShows, peopleShow } from "./camera.js";
import { hasSheaf, plantsAt } from "./great-fields.js";
import { drawAtWork, drawWalking } from "./river-people.js";
import { landHasTurned } from "./season-turn.js";

const FIELDS = ["delta", "middle", "thebes"];
const GOATS = 3;
const EATEN_AFTER = 14; // seconds that the stubble stands before a goat may have it
const SHEAF_WAITS = 12;
const EATING = 6;
const PICKING_UP = 2.5;
const GOAT_SPEED = 0.32;
const WALK_SPEED = 0.45;
const MOST_IN_STACK = 9;
const FIRST_NUMBER = 4100;
const parties = {};

const isDown = (plant, waits) => plant.worked > waits;

// Beside the field, on the side away from the river, where nothing stands.
function placeBeside(list, side) {
  const xs = list.map((index) => cropSpots[index][0]).sort((one, other) => one - other);
  const middle = xs[Math.floor(xs.length / 2)];
  const deepest = Math.max(
    ...list.map((index) => Math.abs(cropSpots[index][2] - riverZ(cropSpots[index][0]))),
  );
  for (let i = 0; i < 24; i++) {
    const x = middle + Math.ceil(i / 2) * 0.6 * (i % 2 ? 1 : -1);
    const z = riverZ(x) + side * (deepest + 0.75);
    if (freeLand(x, z, 0.8)) {
      return { x, z };
    }
  }
  return null;
}

function nearest(list, from, fits) {
  let best;
  let shortest = Infinity;
  for (const index of list) {
    const [x, , z] = cropSpots[index];
    const far = Math.hypot(x - from.x, z - from.z);
    if (far < shortest && fits(plants[index], index)) {
      shortest = far;
      best = index;
    }
  }
  return best;
}

/** Takes one step towards a goal. True once they are there. */
export function stepTowards(one, x, z, step) {
  const far = Math.hypot(x - one.x, z - one.z);
  one.moving = far > 0.02;
  if (!one.moving) {
    return true;
  }
  const share = Math.min(1, step / far);
  one.turn = Math.atan2(x - one.x, z - one.z);
  one.x += (x - one.x) * share;
  one.z += (z - one.z) * share;
  one.walked = (one.walked ?? 0) + far * share;
  return false;
}

function goatEats(party, goat, i, list, seconds) {
  const wanted = (plant, index) =>
    !plant.cleared &&
    isDown(plant, EATEN_AFTER) &&
    (!hasSheaf(index) || plant.sheafTaken) &&
    party.goats.every((other) => other === goat || other.plant !== index);
  if (goat.plant === undefined || !list.includes(goat.plant) || !isDown(plants[goat.plant], 0)) {
    goat.plant = nearest(list, goat, wanted);
    goat.ate = 0;
  }
  if (goat.plant === undefined) {
    // Nothing left, so it goes back to the others.
    stepTowards(goat, party.x - 0.7 + i * 0.24, party.z + (i % 2) * 0.3, seconds * GOAT_SPEED);
    return;
  }
  const [x, , z] = cropSpots[goat.plant];
  if (stepTowards(goat, x - 0.16, z, seconds * GOAT_SPEED)) {
    goat.ate += seconds;
    // It goes down while the goat eats.
    plants[goat.plant].cleared = clamp(goat.ate / EATING, 0.01, 1);
    if (goat.ate >= EATING) {
      goat.plant = undefined;
    }
  }
}

function gleanerWorks(party, list, seconds) {
  const { gleaner } = party;
  const step = seconds * WALK_SPEED;
  if (gleaner.carries) {
    if (stepTowards(gleaner, party.x + 0.5, party.z - 0.1, step)) {
      gleaner.carries = false;
      party.stack++;
    }
    return;
  }
  if (gleaner.plant === undefined || !list.includes(gleaner.plant) || plants[gleaner.plant].sheafTaken) {
    gleaner.plant = nearest(
      list,
      gleaner,
      (plant, index) => hasSheaf(index) && !plant.sheafTaken && isDown(plant, SHEAF_WAITS),
    );
    gleaner.busy = 0;
  }
  if (gleaner.plant === undefined) {
    stepTowards(gleaner, party.x + 0.5, party.z - 0.1, step);
    return;
  }
  const [x, , z] = cropSpots[gleaner.plant];
  if (stepTowards(gleaner, x + 0.1, z + party.side * 0.3, step)) {
    gleaner.turn = Math.atan2(0, -party.side);
    gleaner.busy += seconds;
    if (gleaner.busy > PICKING_UP) {
      plants[gleaner.plant].sheafTaken = true;
      gleaner.plant = undefined;
      gleaner.carries = true;
    }
  }
}

// The child stays a few steps behind, and stoops wherever something was dropped.
function childFollows({ gleaner, child }, seconds) {
  if (Math.hypot(gleaner.x - child.x, gleaner.z - child.z) > (child.moving ? 0.45 : 0.9)) {
    stepTowards(child, gleaner.x, gleaner.z, seconds * WALK_SPEED * 1.2);
  } else {
    child.moving = false;
  }
}

function newParty({ x, z }, side) {
  return {
    x,
    z,
    side,
    stack: 0,
    gleaner: { x: x + 0.5, z: z - 0.1, turn: 0 },
    child: { x: x + 0.9, z: z + 0.1, turn: 0 },
    goats: Array.from({ length: GOATS }, (_, i) => ({
      x: x - 0.7 + i * 0.24,
      z: z + (i % 2) * 0.3,
      turn: 1 + i,
    })),
  };
}

const drawParty = (party, number, time) => drawSmall(() => drawGroup(party, number, time));

function drawGroup(party, number, time) {
  const { gleaner, child, goats } = party;
  if (!landShows(party.x)) {
    return;
  }
  goats.forEach((goat, i) => {
    const step = goat.moving ? Math.abs(Math.sin(goat.walked * 22)) * 0.012 : 0;
    const chewing = goat.moving ? 0 : Math.sin(time * 0.9 + i * 2) * 0.12;
    // An animal looks along its own x.
    const y = groundHeight(goat.x, goat.z) + 0.02 + step;
    const turn = goat.turn - Math.PI / 2 + chewing;
    if (goat.moving) {
      putWalking("goat", goat.x, y, goat.z, turn, goat.walked, 1.05);
    } else {
      putThing("goat", goat.x, y, goat.z, turn, 1.05);
    }
  });
  for (let i = 0; i < Math.min(MOST_IN_STACK, party.stack); i++) {
    const level = Math.floor(i / 3);
    const [x, z] = [party.x + 0.8 + (i % 3) * 0.13 + level * 0.05, party.z];
    putThing("sheaf", x, groundHeight(x, z) + 0.02 + level * 0.11, z, i * 1.9, 1.1);
  }
  if (!peopleShow(gleaner.x)) {
    return;
  }
  const beat = time * 3 + number;
  if (gleaner.moving) {
    const load = gleaner.carries ? "sheaf" : undefined;
    drawWalking(gleaner.x, gleaner.z, gleaner.turn, gleaner.walked, number, { load, beat });
  } else {
    drawAtWork(
      gleaner.x,
      gleaner.z,
      gleaner.turn,
      gleaner.plant === undefined ? "sit" : "mould",
      number,
      beat,
    );
  }
  if (child.moving) {
    drawWalking(child.x, child.z, child.turn, child.walked, number + 1, { child: true, beat });
  } else {
    const job = gleaner.plant === undefined && !gleaner.moving ? "sit" : "mould";
    drawAtWork(child.x, child.z, child.turn, job, number + 1, beat + 2, { child: true });
  }
}

export function clearTheFields(seconds, time) {
  FIELDS.forEach((field, at) => {
    const all = state.season === 2 ? plantsAt(field) : [];
    for (const side of [-1, 1]) {
      const name = field + side;
      const list = all.filter(
        (index) => (cropSpots[index][2] > riverZ(cropSpots[index][0]) ? 1 : -1) === side,
      );
      if (!list.length || !landHasTurned(cropSpots[list[0]][0])) {
        delete parties[name];
        continue;
      }
      if (!parties[name]) {
        const place = placeBeside(list, side);
        if (!place) {
          continue;
        }
        parties[name] = newParty(place, side);
        // What was cut in the months before was cleared then, but for a little.
        const before = list.filter((index) => plants[index].cleared);
        parties[name].stack = before.filter(hasSheaf).length;
      }
      const party = parties[name];
      party.goats.forEach((goat, i) => goatEats(party, goat, i, list, seconds));
      gleanerWorks(party, list, seconds);
      childFollows(party, seconds);
      drawParty(party, FIRST_NUMBER + at * 4 + side + 1, time);
    }
  });
}
