// The people who bring and build whatever is new on the land (src/art/arrivals.js): masons at a wall that goes up, people who tip
// out baskets of earth and spread it, four at the ropes of a statue, and somebody walking along with a jar.
import { groundHeight } from "../art/ground.js";
import { landKinds } from "../art/land-models.js";
import { onTheMove } from "../art/living-land.js";
import { putThing } from "../art/river-life-models.js";
import { rowsOf } from "../art/arrivals.js";
import { drawSmall } from "../art/small-scenes.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { drawBuilders, forgetBuilders } from "./builders-at-work.js";
import { view } from "./camera.js";
import { drawAtWork, drawCarrier, drawWalking } from "./river-people.js";
import { roomForMore } from "./skeleton.js";

const SEEN_FROM = 34;
const MOST = 12; // places with people at once
const NUMBERS = 34000;
const MASON = 0.3;
const LOW = 0.18; // what's lower than this needs no masons

let working = new Map(); // by name

const numberOf = ({ name }) => {
  let sum = 0;
  for (const letter of name) {
    sum = (sum * 31 + letter.charCodeAt(0)) % 90;
  }
  return NUMBERS + sum * 10;
};

function sizeOf({ kind, size }) {
  const { min, max } = landKinds[kind].shape.boundingBox;
  return { wide: (max.x - min.x) * size, high: max.y * size, deep: (max.z - min.z) * size };
}

// Seen from the middle of the thing, with its front along +z.
const onTheMap = ({ x, z, turn = 0 }, atX, atZ) => [
  x + atX * Math.cos(turn) + atZ * Math.sin(turn),
  z - atX * Math.sin(turn) + atZ * Math.cos(turn),
];
const facing = ([x, z], [toX, toZ]) => Math.atan2(toX - x, toZ - z);

const crews = {
  laid(thing, seconds, time) {
    const { wide, high, deep } = sizeOf(thing);
    if (high < LOW) {
      return crews.spread(thing, seconds, time);
    }
    return !drawBuilders(
      "land" + thing.name,
      {
        ...{
          x: thing.x,
          y: thing.y,
          z: thing.z,
          turn: thing.turn ?? 0,
          wide,
          high,
          deep,
          size: MASON,
          block: 1.3,
        },
        ...{
          solid: true,
          gangs: wide + deep > 2.4 ? 2 : 1,
          number: numberOf(thing),
          time,
          seconds,
          atOnce: true,
        },
        rows: rowsOf(thing.kind, high / thing.size).rows,
      },
      thing.grown,
    );
  },

  // Two come with baskets of earth, and one spreads it where the edge is now.
  spread(thing, seconds, time) {
    const { wide, deep } = sizeOf(thing);
    const number = numberOf(thing);
    const edge = clamp(thing.grown, 0, 1) - 0.5;
    const spot = onTheMap(thing, edge * wide, edge * deep);
    const [heapX, heapZ] = onTheMap(thing, wide / 2 + 1, deep / 2 + 0.7);
    drawSmall(() => {
      const stands = onTheMap(thing, edge * wide + 0.16, edge * deep + 0.16);
      drawAtWork(...stands, facing(stands, spot), "hoe", number, time * 3, { still: true });
      for (const i of [0, 1]) {
        const goal = onTheMap(thing, edge * wide + 0.2 - i * 0.35, edge * deep + 0.1 + i * 0.25);
        const [from, to] = thing.wanted ? [[heapX + i * 0.2, heapZ], goal] : [goal, [heapX + i * 0.2, heapZ]];
        drawCarrier(from, to, number + 1 + i, time, "basket", { speed: 0.5, rest: 0.9 });
      }
    });
    return true;
  },

  raised(thing, seconds, time) {
    const { high } = sizeOf(thing);
    const number = numberOf(thing);
    const { tilt = 0 } = thing.now;
    const lean = thing.turn ?? 0;
    // The top comes over from one side, and the ropes go to the other.
    const top = [-Math.sin(tilt) * high * 0.9, Math.cos(tilt) * high * 0.9];
    drawSmall(() => {
      for (const i of [0, 1, 2, 3]) {
        const far = 0.5 + high * 0.5 + Math.floor(i / 2) * 0.2 + (1 - tilt / 1.45) * 0.35;
        const across = i % 2 ? 0.09 : -0.09;
        const [x, z] = onTheMap({ ...thing, turn: lean }, far, across);
        const pulls = tilt > 0.02;
        drawWalking(x, z, lean + Math.PI / 2, pulls ? far * 1.2 : 0, number + i, {
          load: pulls ? "haul" : undefined,
          amount: pulls ? 0.6 : 0,
          beat: time * 3,
        });
      }
    });
    if (tilt > 0.02) {
      for (const across of [-0.09, 0.09]) {
        const [x, z] = onTheMap({ ...thing, turn: lean }, top[0], 0);
        const end = onTheMap({ ...thing, turn: lean }, 0.7 + high * 0.5, across);
        const long = Math.hypot(end[0] - x, end[1] - z);
        const y = thing.y + top[1];
        const drop = y - groundHeight(...end) - 0.16;
        putThing(
          "towRope",
          x,
          y,
          z,
          facing([x, z], end),
          [1, 1, Math.hypot(long, drop)],
          Math.atan2(drop, long),
        );
      }
    }
    return true;
  },

  carried(thing, seconds, time) {
    const { now, wanted, grown } = thing;
    const [x, z] = [thing.x + (now.dx ?? 0), thing.z + (now.dz ?? 0)];
    const way = (wanted ? 0 : Math.PI) + facing([thing.from.x, thing.from.z], [thing.x, thing.z]);
    const behind = 0.12;
    const there = grown > 0.88;
    drawSmall(() => {
      const spot = [x - Math.sin(way) * behind, z - Math.cos(way) * behind];
      if (there) {
        drawAtWork(...spot, way, "lift", numberOf(thing), time * 2, { still: true });
      } else {
        drawWalking(...spot, way, now.walked ?? 0, numberOf(thing), { load: "basket", beat: time * 3 });
      }
    });
    return true;
  },

  pitched(thing, seconds, time) {
    const { wide, deep } = sizeOf(thing);
    drawSmall(() => {
      for (const side of [-1, 1]) {
        const spot = onTheMap(thing, side * (wide / 2 + 0.1), side * deep * 0.2);
        drawAtWork(
          ...spot,
          facing(spot, [thing.x, thing.z]),
          "holdUp",
          numberOf(thing) + (side > 0),
          time * 3,
          { still: true },
        );
      }
    });
    return true;
  },

  // Trees are put in by hand. Whatever only turns green needs nobody.
  grows(thing, seconds, time) {
    if (/^(palm|acacia|youngAcacia)/.test(thing.kind) && thing.grown < 0.7) {
      const spot = onTheMap(thing, 0.16, 0.14);
      drawSmall(() =>
        drawAtWork(
          ...spot,
          facing(spot, [thing.x, thing.z]),
          thing.wanted ? "hoe" : "chop",
          numberOf(thing),
          time * 3,
          { still: true },
        ),
      );
    }
    return true;
  },
};

export function animateArrivals(seconds, time) {
  if (view.d > SEEN_FROM) {
    working.forEach((thing, name) => forgetBuilders("land" + name));
    working = new Map();
    return;
  }
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const near = [...onTheMove()]
    .filter(
      ({ wait, grown, wanted, lasts, way }) =>
        lasts && wait <= 0 && crews[way] && (wanted ? grown < 1 : grown > 0),
    )
    .map((thing) => ({ thing, far: Math.hypot(thing.x - view.x, thing.z - lookZ) }))
    .filter(({ far }) => far < view.d * 0.6)
    .sort((one, other) => one.far - other.far)
    .map(({ thing }) => thing);
  // Those who are at work stay until it's done, and then go home.
  const chosen = [...working.values()].filter((thing) => thing.wanted || thing.grown > 0);
  for (const thing of near) {
    if (chosen.length < MOST && !chosen.includes(thing)) {
      chosen.push(thing);
    }
  }
  const now = new Map();
  for (const thing of chosen) {
    if (!roomForMore()) {
      break;
    }
    const busy = thing.grown < 1 || (thing.way === "laid" && thing.wanted);
    if (busy && crews[thing.way](thing, seconds, time)) {
      now.set(thing.name, thing);
    }
  }
  working = now;
}
