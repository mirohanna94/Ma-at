// The donkeys that carry goods to a town along the river road when there's no boat to do it. A season's walk is spread over
// the months, as a boat's voyage is in metal-boats.js.
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge } from "../map/river-shape.js";
import { goalX } from "../rules/boats.js";
import { loadsOnTheRiver } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { drawDonkey, measured, onPath, pathFrom } from "./caravans.js";
import { drawWalking, landShows, standingHeight } from "./river-people.js";

const PACE = 0.55; // while the pharaoh looks on
const HURRY = 6; // when a month has passed, they catch up with where they ought to be
const SHARE = 0.9; // of a month's way that they may walk while he looks
const BETWEEN = 0.55;
const EAST = 1; // the mines are on this side
const PACK = { gold: "goldBar", copper: "copperBar" };

let trains = new Map(); // load id → { path, walked, donkeys, load }
let game = null;

function setOut(load) {
  const start = [[load.from, riverZ(load.from) + EAST * (fieldEdge(load.from) + 1.02)]];
  const path = measured(pathFrom(start, EAST, goalX(load.to)));
  const train = { path, load, donkeys: clamp(Math.ceil(load.n * 1.6), 2, 5) };
  train.walked = (path.length * (load.of - load.months)) / load.of;
  trains.set(load.id, train);
  return train;
}

function walk(train, seconds) {
  const { path, load } = train;
  const month = path.length / load.of;
  const begun = month * (load.of - load.months);
  train.moving = train.walked < begun + month * SHARE;
  if (train.moving) {
    train.walked += seconds * (train.walked < begun ? Math.max(HURRY, begun - train.walked) : PACE);
  }
}

function draw({ path, walked, donkeys, load, moving }, time) {
  // A man in front, the donkeys, and somebody with a stick behind them.
  for (let i = 0; i <= donkeys + 1; i++) {
    const far = walked - i * BETWEEN;
    if (far <= 0) {
      continue;
    }
    const at = onPath(path, far);
    if (i > 0 && i <= donkeys) {
      drawDonkey(at, false, far, moving);
      const back = standingHeight(at.x, at.z) + 0.3;
      for (const side of [-1, 1]) {
        putThing(PACK[load.metal] || "sack", at.x, back, at.z + side * 0.07, 0, PACK[load.metal] ? 1.3 : 0.7);
      }
      continue;
    }
    drawWalking(at.x, at.z, Math.atan2(at.dx, at.dz), far, 3500 + (load.id % 20) * 8 + i, {
      load: i ? "stick" : undefined,
      amount: moving ? 1 : 0,
      beat: moving ? undefined : time,
    });
  }
}

// For the labels, as metalBoats() is.
export const donkeyTrains = () =>
  [...trains.values()].map(({ path, walked, load }) => {
    const { x, z } = onPath(path, walked);
    return { x, z, metal: load.metal, amount: load.n, to: load.to, donkeys: true };
  });

export function animateDonkeyTrains(seconds, time) {
  if (game !== state) {
    game = state;
    trains = new Map();
  }
  const loads = loadsOnTheRiver().filter((load) => load.by === "donkey");
  for (const id of trains.keys()) {
    if (!loads.some((load) => load.id === id)) {
      trains.delete(id);
    }
  }
  for (const load of loads) {
    const train = trains.get(load.id) || setOut(load);
    train.load = load;
    walk(train, seconds);
    if (landShows(onPath(train.path, train.walked).x)) {
      draw(train, time);
    }
  }
}
