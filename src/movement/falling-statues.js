// A city that can't stand the pharaoh any more puts ropes round his statue and pulls it over. It breaks as it lands, in
// another way each time, and what lies there afterwards is one still shape: see src/art/break-once.js.
import { Mesh } from "three";
import { breakOnce } from "../art/break-once.js";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { cityModels } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { landKinds } from "../art/land-models.js";
import { insideAHouse } from "../art/great-city.js";
import { drawSmall } from "../art/small-scenes.js";
import { putInPlace } from "../art/river-life-models.js";
import { world } from "../art/stage.js";
import { clamp } from "../lib/maths.js";
import { spotOfWork } from "../map/statue-ground.js";
import { brokenStatues, clearRubble, layRubble, outlineOf, withinRubble } from "../map/rubble.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { isDry, roomAt } from "./angry-city.js";
import { drawDust } from "./city-raid.js";
import { shakeView } from "./camera.js";
import { drawAt } from "./land-people.js";
import { walkPose } from "./poses.js";
import { raid } from "./raid-clock.js";
import { standingHeight } from "./river-people.js";
import { landHasTurned } from "./season-turn.js";
import { roomForMore } from "./skeleton.js";

// The top of the plinth that a statue stands on, before the statue's own size.
const PLINTH = { foot: 0.12, wide: 0.31, deep: 0.43 };
const COME = 3; // how long they take from the gate to the ropes
const PULL = 1.6; // and how long they pull before it gives way
const LEAVE = 5; // then they step aside, and go back in
const LINES = [-0.26, 0.26];
const IN_A_LINE = 3;
const PACE = 1.1;
const ASIDE = 0.7;

const statues = new Map();

// `much` is how big everything is drawn there, next to a city of the old size: a statue in a growing city is as small as its
// houses, and so are the people who pull it down.
const besideRope = (x, z, side, size, much, line, i) => {
  const far = 0.95 * size + (0.35 + i * 0.27) * much;
  return [x + (side.x * far + side.z * line * much), z + (side.z * far - side.x * line * much)];
};

// They may stand in a field to do this, but not in the water, a statue or a building.
function roomToPull(index, others, much, [x, z]) {
  const { x: cityX, z: cityZ } = cityModels[index];
  if (much < 1) {
    return (
      isDry(x, z) &&
      !insideAHouse(x, z) &&
      others.every((lot) => Math.hypot(lot.x - x, lot.z - z) > 0.5 * much)
    );
  }
  const inTheCity = Math.abs(x - cityX) < HALF_WIDTH + 0.15 && Math.abs(z - cityZ) < HALF_DEPTH + 0.15;
  return isDry(x, z) && !inTheCity && others.every((lot) => Math.hypot(lot.x - x, lot.z - z) > 0.5);
}

function othersIn({ index, place }) {
  return (landMemory().cities[index].works ?? [])
    .filter((work) => work.list !== "statues" || work.place !== place)
    .map((work) => spotOfWork(index, state.cities[index].at, work))
    .filter(Boolean);
}

// The directions it can be pulled in: away from the city, not on to another statue, a building or the way to the gate, and
// with dry ground for the people at the ropes.
function waysToFall(mark) {
  const { x, z, size, much, index } = mark;
  const city = cityModels[index];
  const others = othersIn(mark);
  const out = Math.atan2(x - city.x, z - city.z);
  const scored = [-1.2, -0.6, 0, 0.6, 1.2].map((aside) => {
    const angle = out + aside;
    const side = { x: Math.sin(angle), z: Math.cos(angle) };
    const landing = [0.45, 0.85].map((far) => [x + side.x * far * size, z + side.z * far * size]);
    const hits = landing.filter(
      ([px, pz]) =>
        others.some((lot) => Math.hypot(lot.x - px, lot.z - pz) < 0.62 * much) ||
        Math.abs(px - city.x) < 0.35 * much,
    ).length;
    const wet = landing.filter((spot) => !roomAt(index, ...spot)).length;
    const room = LINES.flatMap((line) =>
      [0, 1, 2].map((i) => besideRope(x, z, side, size, much, line, i)),
    ).filter((spot) => roomToPull(index, others, much, spot)).length;
    return { angle, score: room - hits * 20 - wet };
  });
  const best = Math.max(...scored.map(({ score }) => score));
  return scored.filter(({ score }) => score > best - 1.5).map(({ angle }) => angle);
}

function breakOf(mark) {
  const { kind, size, much, seed, turn = 0, narrow = 1 } = mark;
  const { shape } = landKinds[kind];
  const half = (narrow * much) / size;
  const sideways = Math.abs(Math.sin(turn)) > 0.7;
  const [wide, deep] = sideways ? [PLINTH.deep, PLINTH.wide] : [PLINTH.wide, PLINTH.deep];
  return breakOnce(turn ? shape.clone().rotateY(turn) : shape, {
    seed,
    foot: PLINTH.foot * half,
    ledge: [wide * half, deep * half],
    ways: waysToFall(mark),
  });
}

function putModel(statue, model) {
  if (statue.model) {
    takeAway(statue);
  }
  model.position.set(statue.x, statue.floor ?? groundHeight(statue.x, statue.z), statue.z);
  model.scale.setScalar(statue.size);
  world.add(model);
  statue.model = model;
}
function takeAway({ model }) {
  world.remove(model);
  model.traverse((part) => part.geometry?.dispose());
}

function lieStill(statue) {
  const heap = new Mesh(statue.fall.still(), landKinds[statue.kind].look);
  statue.side = statue.fall.side;
  statue.outline = outlineOf(heap.geometry, statue.side);
  heap.castShadow = heap.receiveShadow = true;
  putModel(statue, heap);
  statue.fall = null;
}

// `marks` are all the statues that should lie broken now: { name, kind, x, z, size, seed, index, place }.
// With `atOnce` nobody has to see them fall, because a game has just been opened.
brokenStatues.show = showBrokenStatues;
function showBrokenStatues(marks, atOnce) {
  const wanted = new Set(marks.map(({ name }) => name));
  for (const [name, statue] of statues) {
    if (!wanted.has(name) || atOnce) {
      takeAway(statue);
      clearRubble(name);
      statues.delete(name);
    }
  }
  for (const mark of marks) {
    const known = statues.get(mark.name);
    if (known?.seed === mark.seed && known.x === mark.x && known.z === mark.z) {
      continue;
    }
    if (known) {
      takeAway(known);
      clearRubble(mark.name);
    }
    const statue = {
      ...mark,
      fall: breakOf(mark),
      age: 0,
      landed: false,
      before: raid.city < 0 ? COME + PULL : 0,
    };
    statues.set(mark.name, statue);
    if (atOnce || known) {
      lieStill(statue);
      statue.age = Infinity;
      keepClear(statue, Infinity);
    } else {
      putModel(statue, statue.fall.group(landKinds[mark.kind].look));
    }
  }
}

// People keep off the place where it will come down, and then out of the heap itself. Until it lies still that is a guess.
function keepClear(statue, seconds) {
  const { name, x, z, size, side, before, age, index } = statue;
  const guess = { x: side.x * 0.65, z: side.z * 0.65, long: 0.6, wide: 0.35 };
  const outline = statue.outline ?? guess;
  const known = (statue.known = Math.min(1, (statue.known ?? 0) + (statue.outline ? seconds : 0)));
  const measure = (part) => guess[part] + (outline[part] - guess[part]) * known;
  const { x: cityX, z: cityZ } = cityModels[index];
  const far = Math.hypot(x - cityX, z - cityZ) || 1;
  layRubble(name, {
    x: x + measure("x") * size,
    z: z + measure("z") * size,
    long: measure("long") * size,
    wide: measure("wide") * size,
    side,
    out: { x: (x - cityX) / far, z: (z - cityZ) / far },
    share: clamp(age - before + 1.5, 0, 1),
  });
}

const lengthOf = (way) =>
  way.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - way[i][0], z - way[i][1]), 0);

// Where somebody is after walking this far, or null once they are there.
function alongWay(way, walked) {
  let left = walked;
  for (let i = 1; i < way.length; i++) {
    const [dx, dz] = [way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]];
    const length = Math.hypot(dx, dz);
    if (left < length) {
      const share = left / length;
      return { at: [way[i - 1][0] + dx * share, way[i - 1][1] + dz * share], facing: Math.atan2(dx, dz) };
    }
    left -= length;
  }
  return null;
}

// Where they come from and go to. A growing city has no gate, so there it's a street further in.
function throughTheGate({ x, z }, row) {
  const inside = [x + (row - 0.5) * 0.12, z + HALF_DEPTH];
  return [[inside[0], inside[1] + 0.45], inside];
}
function intoTheStreets([x, z], city) {
  const far = Math.hypot(city.x - x, city.z - z) || 1;
  const towards = (away) => [x + ((city.x - x) / far) * away, z + ((city.z - z) / far) * away];
  return [towards(Math.min(far, 0.5)), towards(Math.min(far, 1.2))];
}

// Two lines of people on the side that it falls to. They let go and step aside as it comes, and walk home.
function pullers(statue, time) {
  const { x, z, size, much, side, before, age, index } = statue;
  const across = [side.z, -side.x];
  const turn = Math.atan2(-side.x, -side.z);
  const neck = [x + side.x * 0.1, groundHeight(x, z) + PLINTH.foot * much + 0.6 * size, z + side.z * 0.1];
  const others = othersIn(statue);
  const city = cityModels[index];
  LINES.forEach((line, row) => {
    const sideways = Math.sign(line);
    let first = null;
    for (let i = 0; i < IN_A_LINE && roomForMore(); i++) {
      const place = besideRope(x, z, side, size, much, line, i);
      if (!roomToPull(index, others, much, place)) {
        continue;
      }
      first ??= place;
      const number = 700 + index * 20 + row * IN_A_LINE + i;
      const away = age - before - 0.25;
      const aside = [0, 1].map((axis) => place[axis] + across[axis] * sideways * ASIDE * much);
      const [outside, inGate] = much < 1 ? intoTheStreets(aside, city) : throughTheGate(city, row);
      const way = away > 0 ? [place, aside, outside, inGate] : [inGate, outside, place];
      const walked = away > 0 ? away * PACE * much : lengthOf(way) - ((COME - age) * PACE - i * 0.05) * much;
      if (age < COME && walked < 0) {
        continue; // still inside
      }
      const step = alongWay(way, walked);
      if (away > 0 && !step) {
        continue;
      }
      if (step) {
        drawAt(...step.at, step.facing, walkPose((walked * 13) / much + i, 0.8), number);
      } else {
        const strain = Math.sin(time * 5) * 0.3;
        drawAt(...place, turn, walkPose(i + strain, 0.9, "haul"), number);
      }
    }
    if (first && age > COME && age < before) {
      const hand = [first[0], standingHeight(...first) + 0.3 * much, first[1]];
      const [dx, dy, dz] = hand.map((value, axis) => value - neck[axis]);
      const flat = Math.hypot(dx, dz);
      const middle = neck.map((value, axis) => (value + hand[axis]) / 2);
      const long = Math.hypot(flat, dy);
      putInPlace(
        "ropeAlong",
        ...middle,
        Math.atan2(dx, dz),
        [1.6 * much, 1.6 * much, long],
        -Math.atan2(dy, flat),
      );
    }
  });
}

export function animateFallingStatues(seconds, time) {
  for (const statue of statues.values()) {
    if (statue.age > statue.before + LEAVE + 1 && statue.known >= 1) {
      continue;
    }
    if (!statue.age && !landHasTurned(statue.x)) {
      continue;
    }
    statue.age += seconds;
    statue.side ??= statue.fall.side;
    if (statue.before) {
      const { much } = statue;
      withinRubble(() => drawSmall(() => pullers(statue, time), much));
    }
    if (statue.fall && statue.age > statue.before) {
      statue.fall.step(seconds);
      if (statue.fall.landed && !statue.landed) {
        statue.landed = statue.age;
        sound.sfx("heavy");
        shakeView(0.05);
      }
      if (statue.fall.done) {
        lieStill(statue);
      }
    }
    keepClear(statue, seconds);
    if (statue.landed) {
      const { x, z, side, size, much, landed, seed } = statue;
      const since = statue.age - landed;
      drawDust(x + side.x * 0.75 * size, z + side.z * 0.75 * size, since, 1.7 * much, seed, putInPlace);
      drawDust(
        x + side.x * 0.4 * size,
        z + side.z * 0.4 * size,
        since - 0.1,
        1.2 * much,
        seed + 3,
        putInPlace,
      );
    }
  }
}
