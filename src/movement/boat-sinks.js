// A cargo boat goes down. She runs onto a sandbank near the shore, leans over, and her back breaks. The mast comes down with
// the sail, the goods slide off the deck, and her crew swim for the bank. What is left lies there as the wreck.
//
// It is played once, when the news reaches the palace (src/ui/land-news.js). Everything follows from how many seconds have
// passed, so it looks the same however fast the pictures come.
import { Matrix4, Object3D } from "three";
import { putThing, putThingAt } from "../art/river-life-models.js";
import { underSail } from "../art/sails.js";
import { BROKE_AT } from "../art/wreck-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { state } from "../rules/state.js";
import { drawRing } from "./fish.js";
import { CARGO, CEDAR_SIZE, sizeAboard } from "./cargo.js";
import { workAt } from "./river-clock.js";
import {
  drawAtWork,
  drawSwimmer,
  drawWalking,
  peopleShow,
  standingHeight,
  waterTop,
} from "./river-people.js";
import { bend, hullSize, LANE, passes } from "./river-traffic.js";

// When each thing begins, in seconds after she comes into view.
const STRIKES = 4.2;
const SPILLS = 5;
const BREAKS = 7.2;
const MAST_DOWN = 9.2;
const LIES = 13;
export const SINKING_TAKES = 17;
const COMES_FROM = 3.4; // along the river
const FLOATS_OFF = 34; // seconds until what floats is gone

const share = (now, from, to) => clamp((now - from) / (to - from), 0, 1);
const gently = (amount) => amount * amount * (3 - 2 * amount);
const falling = (amount) => amount * amount;

const stories = new Map(); // load → { seconds, turn, ... }

export function startSinking({ load, thing, lost, crew, dead, saved = 0 }) {
  stories.set(load, { seconds: 0, turn: state.turn, thing, lost, crew, dead, saved });
}
export const isSinking = (load) => stories.get(load)?.turn === state.turn;
// She's still afloat for whoever looks at the map, until the news comes.
export const newsIsComing = (load) => state.fleet?.news?.load === load;

// ---- The boat and what is left of her ----

const base = new Object3D();
const part = new Object3D();
const matrix = new Matrix4();
function put(name, [x, y, z], [tilt, turn, lean], size = 1) {
  part.position.set(x, y, z);
  part.rotation.set(tilt, turn, lean, "ZXY"); // leaning over first, then the bow up or down
  part.scale.setScalar(size);
  part.updateMatrix();
  putThingAt(name, matrix.multiplyMatrices(base.matrix, part.matrix));
}

// How each piece lies in the end, in the boat's own size: its place, and how it is tipped, turned and leaned over.
const REST = {
  wreckStern: { at: [0, -0.5, BROKE_AT - 0.12], turns: [0.1, 0.08, 0.5] },
  wreckBow: { at: [0.1, -0.95, BROKE_AT + 0.42], turns: [-0.56, -0.2, 0.3] },
  fallenMast: { at: [-0.3, 0.2, BROKE_AT + 0.3], turns: [0, 0, 0] },
};
const WHOLE = { at: [0, 0, BROKE_AT], turns: [0, 0, 0] };
const towards = (from, to, amount) => from.map((value, i) => lerp(value, to[i], amount));

// `down` goes from 0, when she has just broken, to 1, when she has come to rest.
function halves(down, lean, deeper) {
  for (const [name, late] of [
    ["wreckStern", 0.15],
    ["wreckBow", 0],
  ]) {
    const { at, turns } = REST[name];
    const mine = gently(share(down, late, 0.85 + late));
    // The bow rears up before it settles.
    const rears = name === "wreckBow" ? Math.sin(mine * Math.PI) * -0.3 : Math.sin(mine * Math.PI) * 0.12;
    const [x, y, z] = towards(WHOLE.at, at, mine);
    const [tilt, turn, over] = towards([0, 0, lean], turns, mine);
    put(name, [x, y - deeper, z], [tilt + rears, turn, over]);
  }
}

const MAST_LIES = { tilt: -1.42, turn: 1.25, lean: 0.4 };
function mastAndSail(fallen, lean, deeper, time) {
  const [footX, footY, footZ] = [0, lerp(1.2, 0.72, fallen) - deeper, BROKE_AT + 0.2];
  part.position.set(footX, footY, footZ);
  // It turns as it comes down, so that the sail lands flat.
  part.rotation.set(MAST_LIES.tilt * fallen, 0, lerp(lean, MAST_LIES.lean, fallen), "ZXY");
  part.scale.setScalar(1);
  part.updateMatrix();
  putThingAt(fallen < 1 ? "fallingMast" : "fallenMast", matrix.multiplyMatrices(base.matrix, part.matrix));
  if (fallen >= 1) {
    const swell = Math.sin(time * 1.1) * 0.02;
    putThingAt("tornSail", matrix.multiplyMatrices(base.matrix, sailOnWater(swell)));
  }
}
function sailOnWater(swell) {
  part.position.set(0.55, 0.02 + swell, -1.0);
  part.rotation.set(0.03 + swell, 2.3, 0.04 - swell, "ZXY");
  part.scale.setScalar(0.85);
  part.updateMatrix();
  return part.matrix;
}

function setBase(x, y, z, heading) {
  base.position.set(x, y, z);
  base.rotation.set(0, heading, 0);
  base.scale.setScalar(CEDAR_SIZE);
  base.updateMatrix();
}

const headingAt = (x, way) => {
  const slope = (riverZ(x + 0.5) - riverZ(x - 0.5)) * way;
  return Math.atan2(way, slope);
};

// The wreck, for as many seasons as she lasts. She settles a little more in each.
export function drawWreck({ x, z, way, deeper }, time) {
  setBase(x, waterTop() + 0.02, z, headingAt(x, way));
  const flood = workAt(x).season === 0 ? 0.33 : 0; // she lies on the bed, and the river rises over her
  halves(1, 0, deeper / CEDAR_SIZE + flood);
  if (deeper < 0.05) {
    mastAndSail(1, 0, flood, time);
  } else {
    // The sail has been carried off by now.
    mastAlone(deeper / CEDAR_SIZE + flood);
  }
  // The river breaks on her.
  for (const [along, start] of [
    [-0.75, 0],
    [0.2, 0.4],
    [0.62, 0.7],
  ]) {
    drawRing(x + along, z + 0.12, time * 0.28 + start, 0.3);
  }
}
function mastAlone(deeper) {
  part.position.set(0, 0.72 - deeper, BROKE_AT + 0.2);
  part.rotation.set(MAST_LIES.tilt, 0, MAST_LIES.lean, "ZXY");
  part.scale.setScalar(1);
  part.updateMatrix();
  putThingAt("fallenMast", matrix.multiplyMatrices(base.matrix, part.matrix));
}

// ---- Water thrown up ----

export function burst(x, z, since, much, seed = 0) {
  if (since < 0 || since > 1.7) {
    return;
  }
  drawRing(x, z, since / 1.7, 0.5 + much * 0.5, false);
  drawRing(x, z, (since - 0.25) / 1.45, 0.35 + much * 0.4, false);
  const count = Math.round(16 + much * 44);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + seed;
    const out = 0.12 + unevenness(i, seed + 3) * 0.5 * much;
    const up = 0.7 + unevenness(i, seed + 5) * 1.5 * much;
    const height = since * up - since * since * 2.1;
    const far = 0.06 + out * since * 1.4;
    const inWater = Math.abs(z + Math.sin(angle) * far - riverZ(x)) < riverHalfWidth(x) + 0.05;
    if (height > -0.02 && inWater) {
      const size = (0.6 + unevenness(i, seed + 7)) * (1 - since * 0.45);
      putThing(
        "foamPiece",
        x + Math.cos(angle) * far,
        waterTop() + height,
        z + Math.sin(angle) * far,
        angle,
        size,
        i,
        since * 3,
      );
    }
  }
}

// ---- Goods and planks ----

const FLOATS = ["linen", "papyrus", "acacia"];

// Something that slides over the edge, flies a little, and floats off or goes under.
function overboard(name, { from, to, at, size, floats, seed }, now, time) {
  const since = now - at;
  if (since < 0) {
    return false;
  }
  const lands = 0.75;
  const top = waterTop();
  const into = share(since, 0, lands);
  let [x, y, z] = [lerp(from[0], to[0], into), lerp(from[1], top, falling(into)), lerp(from[2], to[1], into)];
  y += Math.sin(into * Math.PI) * 0.1;
  const wet = since - lands;
  burst(to[0], to[1], wet, 0.25, seed);
  if (wet > 0 && !floats) {
    y = top - wet * 0.45;
    if (wet > 0.7) {
      drawRing(to[0], to[1], wet * 0.8, 0.12);
      return true;
    }
  } else if (wet > 0) {
    // Down to the sea, rocking, and lower and lower in the water.
    x -= wet * (0.05 + unevenness(seed, 4) * 0.05);
    z += Math.sin(wet * 0.3 + seed) * 0.12;
    y =
      top +
      0.01 +
      Math.sin(time * 1.6 + seed) * 0.012 -
      gently(share(wet, FLOATS_OFF * 0.6, FLOATS_OFF)) * 0.2;
    if (wet > FLOATS_OFF) {
      return true;
    }
  }
  const rocks = wet > 0 ? Math.sin(time * 1.3 + seed * 2) * 0.12 : into * 2;
  putThing(name, x, y, z, seed * 1.7 + (wet > 0 ? wet * 0.06 : 0), size, rocks, rocks * 0.6);
  return true;
}

// ---- Her crew ----

const ON_DECK = [
  [0.3, 1.9],
  [-0.3, 1.5],
  [0.34, 1.1],
  [-0.32, 0.75],
  [0.36, -0.1],
  [-0.36, -0.35],
  [0.34, -0.65],
  [-0.2, 2.1],
  [0.4, 0.55],
  [-0.42, 0.2],
  [0.2, -2.3],
  [-0.25, -2.15],
];
const SWIMS = 0.3; // so far in a second
const WALKS = 0.35;

function sailor(index, story, place, now, time) {
  const { x, side, heading, deck } = place;
  const number = 3730 + index;
  const [across, along] = ON_DECK[index % ON_DECK.length];
  const [sin, cos] = [Math.sin(heading), Math.cos(heading)];
  const wreck = { x: place.wreckX, z: place.wreckZ };
  // Whoever stands on the deck leans over with her.
  const leant = across * Math.cos(place.lean) - 0.74 * Math.sin(place.lean);
  const onDeck = (at) => [
    at.x + (leant * cos + along * sin) * CEDAR_SIZE,
    at.z + (along * cos - leant * sin) * CEDAR_SIZE,
  ];
  const leaps = SPILLS + 0.5 + unevenness(index, 31) * 2.9;
  const top = waterTop();
  if (now < leaps) {
    const [px, pz] = onDeck({ x, z: place.z });
    const frightened = now > STRIKES;
    const lifted = Math.sin(place.lean) * across * CEDAR_SIZE;
    drawAtWork(
      px,
      pz,
      frightened ? time * 0.4 * (index % 2 ? 1 : -1) + index : heading,
      frightened ? (index % 3 ? "waveBoth" : "cower") : index % 4 ? "sit" : "watch",
      number,
      time * (frightened ? 5 : 2) + index,
      { y: top + deck + lifted, still: true },
    );
    return;
  }
  const [startX, startZ] = onDeck(wreck);
  const out = 0.34 + unevenness(index, 33) * 0.35;
  const over = -side; // between her and the bank there's no room to jump
  const entersX = startX + (unevenness(index, 35) - 0.5) * 0.5;
  const entersZ = wreck.z + over * (0.3 + out);
  const hits = leaps + 0.7;
  burst(entersX, entersZ, now - hits, 0.45, index);
  if (now < hits) {
    const flown = share(now, leaps, hits);
    drawSwimmer(
      lerp(startX, entersX, flown),
      lerp(top + deck + 0.12, top - 0.1, falling(flown)) + Math.sin(flown * Math.PI) * 0.16,
      lerp(startZ, entersZ, flown),
      Math.atan2(entersX - startX, entersZ - startZ),
      lerp(0.2, 1.9, flown),
      index % 3 ? "dive" : "waveBoth",
      number,
      time * 5,
    );
    return;
  }
  const inWater = now - hits;
  if (index < story.dead) {
    // He comes up once or twice with his arms in the air, and is carried off a little each time.
    const lasts = 7 + unevenness(index, 37) * 9;
    const carried = entersX - inWater * 0.06;
    if (inWater > 0.5 && inWater < lasts) {
      const sinks = gently(share(inWater, lasts - 2.5, lasts)) * 0.55;
      const bobs = Math.sin(inWater * 2.1 + index) * 0.07;
      drawSwimmer(carried, top - 0.17 + bobs - sinks, entersZ, index, 0.12, "thrash", number, time * 7);
    } else if (inWater >= lasts && inWater < lasts + 6) {
      drawRing(carried, entersZ, inWater * 0.7, 0.14);
    }
    return;
  }
  // The others swim around her, and climb out where the bank is free.
  const goalX = wreck.x - 1.5 - (index % 6) * 0.27;
  const goalD = place.season === 0 ? fieldEdge(goalX) + 0.1 : riverHalfWidth(goalX) + 0.16;
  const path = [
    [entersX, entersZ],
    [wreck.x - 1.4 - (index % 4) * 0.16, wreck.z - side * (0.2 + (index % 5) * 0.17)],
    [goalX, riverZ(goalX) + side * goalD],
  ];
  const sits = [goalX + 0.1, riverZ(goalX) + side * (goalD + 0.32 + (index % 2) * 0.22)];
  let left = Math.max(0, inWater - 0.5) * SWIMS * (0.85 + unevenness(index, 39) * 0.4);
  for (let i = 0; i + 1 < path.length; i++) {
    const [[ax, az], [bx, bz]] = [path[i], path[i + 1]];
    const long = Math.hypot(bx - ax, bz - az);
    if (left < long) {
      const at = left / long;
      const risen = share(inWater, 0.4, 0.9);
      drawSwimmer(
        lerp(ax, bx, at),
        lerp(top - 0.5, top - 0.03, risen),
        lerp(az, bz, at),
        Math.atan2(bx - ax, bz - az),
        1.5,
        "swim",
        number,
        time * 5.5 + index,
      );
      // Experienced boatmen take something with them, tied to their backs.
      if (story.saved && index % 2) {
        putThing(
          CARGO[story.thing],
          lerp(ax, bx, at),
          top + 0.05,
          lerp(az, bz, at),
          Math.atan2(bx - ax, bz - az),
          0.6,
        );
      }
      return;
    }
    left -= long;
  }
  const [ax, az] = path.at(-1);
  const long = Math.hypot(sits[0] - ax, sits[1] - az);
  const walked = (left / SWIMS) * WALKS;
  if (walked < long) {
    const at = walked / long;
    const [px, pz] = [lerp(ax, sits[0], at), lerp(az, sits[1], at)];
    drawWalking(px, pz, Math.atan2(sits[0] - ax, sits[1] - az), walked, number, {
      y: Math.max(top - 0.12, standingHeight(px, pz)),
    });
    return;
  }
  const looks = Math.atan2(wreck.x - sits[0], wreck.z - sits[1]);
  const rests = ["sit", "headDown", "watch", "sit", "wail"][index % 5];
  drawAtWork(...sits, looks, rests, number, time * 1.5 + index, { still: true });
}

// ---- All of it together ----

/** Draws her last minutes. `x` and `z` are where the wreck will lie, on this `side` of the river. */
export function animateSinking({ load, x: wreckX, z: wreckZ, side, way }, seconds, time) {
  const story = stories.get(load);
  const now = (story.seconds += seconds);
  const { season } = workAt(wreckX);
  // She sails in from the side she comes from, and turns towards the shore.
  const sailed = share(now, 0, STRIKES);
  const x = wreckX - way * COMES_FROM * (1 - sailed);
  const steered = gently(share(sailed, 0.15, 1));
  const lane = riverZ(x) + bend(x, side * LANE);
  const ending = riverZ(x) + (wreckZ - riverZ(wreckX));
  const z = lerp(lane, ending, steered);
  const drift = (Math.sin(share(sailed, 0.15, 1) * Math.PI) * 0.34 * side) / 1;
  const heading = headingAt(x, way) - Math.sign(way) * drift;
  const struck = now - STRIKES;
  const shakes = struck > 0 ? Math.exp(-struck * 2.2) * Math.sin(struck * 17) : 0;
  const leaning = 0.42 * gently(share(now, STRIKES + 0.5, BREAKS)) + shakes * 0.05;
  const lean = leaning * -way * -1; // towards whoever looks at the map
  const settles = gently(share(now, STRIKES + 0.8, BREAKS)) * 0.24;
  const floats = struck > 0 ? 0 : Math.sin(time * 1.5) * 0.015;
  const y = waterTop() + 0.02 + floats;
  passes("sinking " + load, x, z - riverZ(x), ...hullSize("cedarBoat", CEDAR_SIZE), seconds);

  setBase(x, y, z, heading);
  if (now < BREAKS) {
    const bowUp = struck > 0 ? -0.09 * Math.min(1, struck * 6) + shakes * 0.08 : 0;
    put(
      underSail("cedarBoat", "sinking " + load),
      [0, -settles + (struck > 0 ? 0.08 : 0), 0],
      [bowUp, 0, lean],
    );
  } else {
    halves(share(now, BREAKS, LIES), lean, 0);
    const fall = falling(share(now, BREAKS + 0.1, MAST_DOWN));
    mastAndSail(fall, lean, 0, time);
  }

  const forward = [Math.sin(heading), Math.cos(heading)];
  const spot = (along, out = 0) => [
    x + forward[0] * along + forward[1] * out,
    z + forward[1] * along - forward[0] * out,
  ];
  burst(...spot(0.95), struck, 1, 1);
  burst(...spot(0.7, 0.2), struck - 0.12, 0.7, 2);
  burst(...spot(0.1), now - BREAKS, 1.2, 3);
  burst(...spot(-0.2, 0.25), now - BREAKS - 0.3, 0.8, 4);
  burst(...spot(-0.75, 0.2), now - MAST_DOWN, 1.1, 5);
  burst(...spot(-0.35, 0.1), now - MAST_DOWN - 0.1, 0.8, 6);
  if (now > BREAKS) {
    // Air comes up out of the hold.
    for (let i = 0; i < 7; i++) {
      const [bx, bz] = spot((unevenness(i, 41) - 0.5) * 1.7, (unevenness(i, 43) - 0.5) * 0.9);
      drawRing(bx, bz, now * 0.55 + i * 0.37, 0.16 + unevenness(i, 45) * 0.16);
    }
  }
  if (!peopleShow(wreckX)) {
    return;
  }

  const deck = 0.31 - settles * CEDAR_SIZE;
  const floating = FLOATS.includes(story.thing);
  // What is on the lower side goes first. `out` is towards whoever looks at the map.
  const pieces = Math.min(
    story.thing === "stone" ? 24 : 10,
    Math.max(4, Math.round(story.lost * (story.thing === "stone" ? 100 : 3))),
  );
  for (let i = 0; i < pieces; i++) {
    const along = -0.35 + (i % 5) * 0.2;
    const [fromX, fromZ] = spot(along);
    const start = [fromX, waterTop() + 0.33 + (i % 3) * 0.05, fromZ];
    const at = SPILLS + 0.2 + i * (story.thing === "stone" ? 0.09 : 0.24);
    const to = [
      wreckX + along + (unevenness(i, 51) - 0.5) * 0.5,
      wreckZ - side * (0.42 + unevenness(i, 53) * 0.4),
    ];
    const size = sizeAboard(story.thing);
    if (
      !overboard(CARGO[story.thing], { from: start, to, at, size, floats: floating, seed: i }, now, time) &&
      now < at
    ) {
      putThing(
        CARGO[story.thing],
        fromX + ((i % 2) - 0.5) * 0.14,
        start[1] - 0.04,
        fromZ + ((i % 3) - 1) * 0.06,
        heading + Math.PI / 2,
        size,
      );
    }
  }
  for (let i = 0; i < 13; i++) {
    const at = BREAKS + unevenness(i, 61) * 1.6;
    const [fromX, fromZ] = spot((unevenness(i, 63) - 0.5) * 0.8);
    const angle = i * 2.4;
    const far = 0.5 + unevenness(i, 65) * 0.5;
    const to = [
      wreckX + Math.cos(angle) * far * 1.4,
      wreckZ - side * (0.12 + Math.abs(Math.sin(angle)) * far * 0.7),
    ];
    const size = i % 4 === 3 ? 0.75 : [0.3 + unevenness(i, 67) * 0.22, 0.38, 0.38];
    overboard(
      i % 4 === 3 ? "floatingJar" : "brokenPlank",
      { from: [fromX, waterTop() + 0.3, fromZ], to, at, size, floats: true, seed: 20 + i },
      now,
      time,
    );
  }
  const place = { x, z, side, heading, deck, wreckX, wreckZ, lean, season };
  for (let i = 0; i < story.crew; i++) {
    sailor(i, story, place, now, time);
  }
}
