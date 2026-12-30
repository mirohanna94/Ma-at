// People who build a wall, brick by brick. Two carriers take turns: one loads bricks at the heap and brings them, while the
// other stands at the wall and hands them up. The mason takes each brick and lays it in its place, all the way round, and
// then begins the next row. The heap goes down as the wall goes up, and nothing comes from nowhere.
//
// Whoever draws the building itself shows it as high as `wallSoFar` says, and these people add the row that is being laid.
import { putInPlace } from "../art/river-life-models.js";
import { stamp } from "../art/shapes.js";
import { HEAPING, KINDS, placesInRow, SIDES, wallSoFar } from "../art/wall-rows.js";
import { clamp, lerp } from "../lib/maths.js";
import { workerLook } from "./looks.js";
import { jobPose, walkPose } from "./poses.js";
import { drawTownsperson } from "./skeleton.js";

const HEAP = { along: 4, deep: 3, high: 4 };
const IN_HEAP = HEAP.along * HEAP.deep * HEAP.high;
const PACE = 0.62; // in a second
const HURRY = 1.15;
const LAYS = { brick: 0.95, stone: 2.6 }; // seconds for one of them, when there are more to come
const LOADS = 1.5; // seconds to take a load off the heap
const LIFTS = 0.5;
const TIRED = 4; // seconds without work before they sit down
const HANDS = [0.4, 0.2]; // how high and how far in front of them somebody carries a load
const STRIDE = 0.093;

const smooth = (share) => share * share * (3 - 2 * share);

// ---- What they remember from one picture to the next ----

const crews = new Map();
export const forgetBuilders = (key) => crews.delete(key);

function newPerson(site, place) {
  return { x: place.x, z: place.z, y: 0, turn: 0, walked: 0, moving: false };
}

// Goes there at a walk. True when they have arrived.
function goTo(person, x, z, { size, seconds }, pace = PACE) {
  const [dx, dz] = [x - person.x, z - person.z];
  const far = Math.hypot(dx, dz);
  const step = Math.min(far, pace * size * seconds);
  person.moving = far > 0.02 * size;
  if (person.moving) {
    person.x += (dx / far) * step;
    person.z += (dz / far) * step;
    person.walked += step;
    person.turn = Math.atan2(dx, dz);
  }
  return far - step < 0.02 * size;
}

const facing = (person, x, z) => (person.turn = Math.atan2(x - person.x, z - person.z) || 0);

// ---- Drawing, with everything counted from the middle of the building ----

function putHere({ x, z, y, turn }, name, at, high, atZ, own = 0, size = 1, tilt = 0) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  putInPlace(name, x + at * cos + atZ * sin, y + high, z - at * sin + atZ * cos, turn + own, size, tilt);
}

function drawHere(site, person, pose, number) {
  const { x, z, y, turn, size } = site;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const look = workerLook(number);
  stamp.position.set(x + person.x * cos + person.z * sin, y + person.y, z - person.x * sin + person.z * cos);
  stamp.rotation.set(0, turn + person.turn, 0);
  stamp.scale.setScalar(size * look.size);
  stamp.updateMatrix();
  drawTownsperson(stamp.matrix, pose, look);
}

const walking = ({ walked }, { size, time }, load) => walkPose(walked / (STRIDE * size), 1, load, time * 3);

// A small stack in somebody's arms, or on the ground in front of them. `high` goes from 0, on the ground, to 1.
function drawStack(site, person, count, high) {
  const { size, kind, block } = site;
  const ahead = lerp(0.24, HANDS[1], high) * size;
  for (let i = 0; i < count; i++) {
    putHere(
      site,
      kind.thing,
      person.x + Math.sin(person.turn) * (ahead + ((i % 2) - 0.5) * kind.deep * size),
      person.y + (HANDS[0] * high + Math.floor(i / 2) * kind.high) * size,
      person.z + Math.cos(person.turn) * (ahead + ((i % 2) - 0.5) * kind.deep * size),
      person.turn,
      Math.min(size * block, size * 1.3),
    );
  }
}

function drawHeap(site, { heap }, share) {
  const { size, kind } = site;
  const count = Math.ceil(share * IN_HEAP);
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(i / (HEAP.along * HEAP.deep));
    const [along, deep] = [i % HEAP.along, Math.floor(i / HEAP.along) % HEAP.deep];
    putHere(
      site,
      kind.thing,
      heap.x + (along - (HEAP.along - 1) / 2) * (kind.long + 0.012) * size,
      layer * kind.high * size,
      heap.z + (deep - (HEAP.deep - 1) / 2) * (kind.deep + 0.012) * size,
      ((i * 7) % 5) * 0.03 - 0.06,
      size,
    );
  }
}

// ---- The carriers ----

const SEATS = [-0.55, 0.55];

function carrierWorks(site, gang, carrier, index) {
  const { size, seconds, time, number } = site;
  const { heap, target, home } = gang;
  const own = number + gang.index * 10 + 1 + index;
  const beat = time * 3 + own;
  const pace = gang.behind ? HURRY : PACE;
  // In front of the heap, on the side of the wall.
  const beside = [heap.x + (index ? 0.18 : -0.18) * size, heap.z + heap.towards * 0.42 * size];
  carrier.since += seconds;
  const next = (doing) => Object.assign(carrier, { doing, since: 0 });
  const other = gang.carriers[1 - index];
  let pose;
  let high = 1;
  switch (carrier.doing) {
    case "fetch": // out of the house next door, or from wherever the bricks are made
      if (goTo(carrier, home.x, home.z, site, pace)) {
        carrier.bricks = site.kind.load;
        next("bring");
      }
      break;
    case "bring":
      if (goTo(carrier, ...beside, site, pace)) {
        facing(carrier, heap.x, heap.z);
        next("putDown");
      }
      break;
    case "putDown":
      high = 1 - smooth(clamp(carrier.since / LIFTS, 0, 1));
      pose = jobPose("lift", high * 45);
      if (carrier.since > LIFTS) {
        carrier.bricks = 0;
        next(gang.heaping ? "fetch" : "load");
      }
      break;
    case "load":
      if (goTo(carrier, ...beside, site, pace)) {
        facing(carrier, heap.x, heap.z);
        pose = jobPose("mould", beat);
        high = 0;
        carrier.loading = (carrier.loading ?? 0) + seconds;
        carrier.bricks = Math.min(site.kind.load, Math.floor((carrier.loading / LOADS) * site.kind.load));
        if (carrier.bricks === site.kind.load) {
          carrier.loading = 0;
          next("lift");
        }
      }
      break;
    case "lift":
      high = smooth(clamp(carrier.since / LIFTS, 0, 1));
      pose = jobPose("lift", high * 45);
      if (carrier.since > LIFTS) {
        next("carry");
      }
      break;
    case "carry": {
      // Whoever comes second waits a step behind, until there's room at the wall.
      const waits = other.doing === "hand" ? 0.45 * size : 0;
      const there = goTo(carrier, target.x + target.nx * waits, target.z + target.nz * waits, site, pace);
      if (there) {
        facing(carrier, target.x - target.nx, target.z - target.nz);
        if (!waits) {
          next("hand");
        }
      }
      break;
    }
    case "hand":
      if (carrier.bricks <= 0) {
        next("load");
      } else if (goTo(carrier, target.x, target.z, site, pace)) {
        facing(carrier, target.x - target.nx, target.z - target.nz);
      }
      break;
    case "rest": {
      const seat = [heap.x + SEATS[index] * size, heap.z + heap.towards * 0.1 * size];
      if (goTo(carrier, ...seat, site)) {
        carrier.turn = heap.towards > 0 ? 0 : Math.PI;
        high = 0;
        pose = jobPose(time % 30 < 20 ? "sit" : "talk", beat);
      }
      break;
    }
    case "leave":
      if (goTo(carrier, home.x, home.z, site)) {
        carrier.gone = true;
      }
      break;
  }
  if (carrier.gone) {
    return;
  }
  // Those who sit have put their bricks back on the heap.
  if (carrier.bricks && carrier.doing !== "rest" && carrier.doing !== "leave") {
    drawStack(site, carrier, carrier.bricks, high);
  }
  const loaded = carrier.bricks > 0 && carrier.doing !== "rest" && carrier.doing !== "leave";
  pose ??= carrier.moving
    ? walking(carrier, site, loaded ? "inHands" : undefined)
    : loaded
      ? walkPose(0, 0, "inHands", beat)
      : jobPose("watch", beat);
  drawHere(site, carrier, pose, own);
}

// ---- The mason ----

function masonWorks(site, gang, wall) {
  const { size, seconds, time, kind, number, block } = site;
  const { mason, places } = gang;
  const own = number + gang.index * 10;
  const top = wall.height;
  // Half a brick more than is there: the one that is on its way.
  const place = places[Math.min(places.length - 1, Math.max(0, gang.laid - wall.row * places.length))];
  const [nx, nz] = SIDES[place.side];
  if (gang.leaves) {
    if (goTo(mason, gang.home.x, gang.home.z, site)) {
      mason.gone = true;
    }
  } else if (gang.heaping || gang.idle > TIRED) {
    const seat = [gang.heap.x, gang.heap.z + gang.heap.towards * 0.5 * size];
    if (goTo(mason, ...seat, site)) {
      mason.turn = gang.heap.towards > 0 ? 0 : Math.PI;
    }
  } else {
    const inside = 0.3 * size;
    const room = [Math.max(0, site.wide / 2 - 0.24 * size), Math.max(0, site.deep / 2 - 0.24 * size)];
    const stand = [
      clamp(place.x - nx * inside, -room[0], room[0]),
      clamp(place.z - nz * inside, -room[1], room[1]),
    ];
    if (goTo(mason, ...stand, site, HURRY)) {
      facing(mason, place.x, place.z);
    }
  }
  if (mason.gone) {
    return;
  }
  // Inside the walls he stands on boards that go up with them.
  const isInside = Math.abs(mason.x) < site.wide / 2 && Math.abs(mason.z) < site.deep / 2;
  const level = isInside && !gang.leaves ? Math.max(0, top - 0.1 * size) : 0;
  mason.y += clamp(level - mason.y, -1.2 * size * seconds, 1.2 * size * seconds);
  if (mason.y > 0.06 * size && isInside) {
    putHere(site, "workBoard", mason.x, mason.y - 0.02 * size, mason.z, 0, size);
    putHere(site, "boardPoles", mason.x, 0, mason.z, 0, [size, mason.y, size]);
  }
  const beat = time * 3 + own;
  // His hands come down on the wall just as the brick does.
  const laying = gang.brick > 0;
  const press = laying ? (gang.brick * Math.PI * 2 + Math.PI / 2) / 0.9 : beat * 0.4;
  const sits = gang.heaping || gang.idle > TIRED;
  const pose = mason.moving
    ? walking(mason, site)
    : jobPose(sits ? "sit" : laying ? "mould" : "watch", laying ? press : beat);
  drawHere(site, mason, pose, own);
  if (!laying) {
    return;
  }
  // From the carrier's arms to the mason's hands, and from there onto the wall.
  const giver = gang.carriers.find(({ doing, bricks }) => doing === "hand" && bricks > 0);
  const hands = {
    x: mason.x + Math.sin(mason.turn) * 0.22 * size,
    y: mason.y + 0.3 * size,
    z: mason.z + Math.cos(mason.turn) * 0.22 * size,
  };
  const from = giver
    ? {
        x: giver.x + Math.sin(giver.turn) * HANDS[1] * size,
        y: HANDS[0] * size + (giver.bricks / 2) * kind.high * size,
        z: giver.z + Math.cos(giver.turn) * HANDS[1] * size,
      }
    : hands;
  const down = gang.brick > 0.45;
  const share = smooth(down ? (gang.brick - 0.45) / 0.55 : gang.brick / 0.45);
  const [one, other] = down ? [hands, { x: place.x, y: top, z: place.z }] : [from, hands];
  // Nobody can hand up a block of stone above their head, so it's pulled up the wall on a rope.
  const onRope = !down && site.of === "stone" && hands.y - from.y > 0.6 * size;
  const across = onRope ? smooth(clamp((gang.brick / 0.45 - 0.8) / 0.2, 0, 1)) : share;
  if (onRope) {
    const y = lerp(from.y, hands.y, share) + kind.high * size;
    putHere(site, "hoistRope", lerp(from.x, hands.x, across), y, lerp(from.z, hands.z, across), 0, [
      size,
      Math.max(0.001, hands.y + 0.25 * size - y),
      size,
    ]);
  }
  putHere(
    site,
    kind.thing,
    lerp(one.x, other.x, down ? share : across),
    lerp(one.y, other.y, share) + (down || onRope ? 0 : Math.sin(share * Math.PI) * 0.12 * size),
    lerp(one.z, other.z, down ? share : across),
    down ? (place.side % 2 ? Math.PI / 2 : 0) : mason.turn,
    size * lerp(1, block, down ? share : 0),
  );
}

// ---- One building ----

function begin(site, key, built) {
  const { wide, deep, size, home, gangs, atOnce, heapAt } = site;
  const crew = Array.from({ length: gangs }, (_, index) => {
    const [nx, nz] = SIDES[gangs === 2 ? index * 2 : index];
    const [halfWide, halfDeep] = [wide / 2, deep / 2];
    const out = 1.15 * size;
    const heap = heapAt ?? { x: nx * (halfWide + out), z: nz * (halfDeep + out) };
    // The side of the heap that they load from.
    heap.towards ??= heap.z > 0 ? -1 : 1;
    const start = atOnce || !home ? { x: heap.x, z: heap.z + heap.towards * 0.4 * size } : home;
    return {
      index,
      nx,
      nz,
      heap,
      home: home ?? { x: heap.x + nx * 3 * size, z: heap.z + nz * 3 * size },
      places: placesInRow(site, index, gangs),
      target: null,
      laid: null,
      brick: 0,
      idle: 0,
      mason: newPerson(site, start),
      carriers: [0, 1].map((i) => ({
        ...newPerson(site, { x: start.x + i * 0.1 * size, z: start.z }),
        doing: built < HEAPING ? "fetch" : "load",
        since: 0,
        bricks: 0,
      })),
    };
  });
  crews.set(key, { gangs: crew, seenAt: site.time });
  return crews.get(key);
}

/** Draws everybody who builds one building, their heap and the row they are laying. `key` tells it apart from others.
 * site: { x, y, z, turn, wide, deep, high } on the map, with its front along +z when `turn` is 0,
 *   `size`   how big a person is, `of` "brick" or "stone", `block` how much bigger the bricks are,
 *   `gangs`  1, 2 or 4, each a mason and two carriers, `mixer` for somebody who makes mortar,
 *   `number` the first number of these people, `time` and `seconds`,
 *   `home`   where they come from and go to, and `heapAt` the heap, both from the middle of the building,
 *   `wallHasRow` if the wall is drawn with the row that isn't finished,
 *   `atOnce` for a game that has just been opened in the middle of it.
 *   `solid`  for a building without rooms. Its layers are drawn as far as they are by whoever draws it (`oneWay` in
 *            src/art/being-built.js), and the builders walk along with the edge.
 * `built` goes from 0 to 1. Gives back true when it's done and everybody has gone. */
export function drawBuilders(key, spot, built) {
  const site = { of: "brick", block: 1, gangs: 1, turn: 0, ...spot };
  site.kind = KINDS[site.of];
  const known = crews.get(key);
  // Whoever wasn't watched for a while is in the middle of the work when you look again.
  const away = known && site.time - known.seenAt > 1.5;
  const crew = known && !away ? known : begin({ ...site, atOnce: site.atOnce || away }, key, built);
  crew.seenAt = site.time;
  const wall = wallSoFar(site, built);
  const done = built >= 1 || site.leaves;
  for (const gang of crew.gangs) {
    const count = gang.places.length;
    const reached = (wall.row + wall.inRow) * count;
    gang.laid = Math.max(gang.laid ?? Math.floor(reached), Math.floor(reached) - 1, wall.row * count);
    // A wall that comes down again, or that nobody has worked on for a while.
    gang.laid = Math.min(gang.laid, Math.floor(reached));
    const owed = reached - gang.laid;
    gang.behind = reached - (gang.before ?? reached) > 1.4 * site.seconds;
    gang.idle = reached > (gang.before ?? 0) + 1e-7 || built < HEAPING ? 0 : gang.idle + site.seconds;
    gang.before = reached;
    gang.heaping = built < HEAPING;
    gang.leaves = done;
    const place = gang.places[clamp(gang.laid - wall.row * count, 0, count - 1)];
    const outside = 0.36 * site.size;
    const [halfWide, halfDeep] = [site.wide / 2, site.deep / 2];
    gang.target = {
      x: gang.nx ? gang.nx * (halfWide + outside) : clamp(place.x, -halfWide * 0.8, halfWide * 0.8),
      z: gang.nz ? gang.nz * (halfDeep + outside) : clamp(place.z, -halfDeep * 0.8, halfDeep * 0.8),
      nx: gang.nx,
      nz: gang.nz,
    };
    for (const carrier of gang.carriers) {
      const rests = gang.idle > TIRED;
      if (done) {
        carrier.doing = "leave";
      } else if (rests && carrier.doing !== "rest") {
        Object.assign(carrier, { doing: "rest", since: 0, bricks: 0, loading: 0 });
      } else if (!rests && carrier.doing === "rest") {
        Object.assign(carrier, { doing: "load", since: 0 });
      } else if (!gang.heaping && carrier.doing === "fetch") {
        Object.assign(carrier, { doing: "load", since: 0 });
      }
    }
    // The next brick is handed up as soon as the work has come that far.
    const giver = gang.carriers.find(({ doing, bricks }) => doing === "hand" && bricks > 0);
    if (gang.brick > 0 || (owed >= 0.02 && giver && !gang.heaping && !done)) {
      if (gang.brick === 0) {
        gang.brick = 0.001;
      }
      const [before] = [gang.brick];
      gang.brick += site.seconds / Math.max(0.25, LAYS[site.of] / Math.max(1, owed));
      if (giver && before <= 0.05 && gang.brick > 0.05 && !gang.taken) {
        giver.bricks--;
        gang.taken = true;
      }
      if (gang.brick >= 1) {
        gang.brick = 0;
        gang.taken = false;
        gang.laid++;
      }
    }
    if (!site.wallHasRow) {
      drawRow(site, gang, wall, done);
    }
    drawHeap(site, gang, wall.heaped * (1 - clamp((built - HEAPING) / (1 - HEAPING), 0, 1)));
    masonWorks(site, gang, wall);
    gang.carriers.forEach((carrier, index) => carrierWorks(site, gang, carrier, index));
  }
  if (site.mixer && !done) {
    drawMixer(site, crew.gangs[0]);
  }
  if (done && crew.gangs.every(({ mason, carriers }) => mason.gone && carriers.every(({ gone }) => gone))) {
    crews.delete(key);
    return true;
  }
  return false;
}

// The bricks of the row that isn't finished yet.
function drawRow(site, gang, wall, done) {
  if (done || gang.heaping || site.solid) {
    return;
  }
  const inRow = gang.laid - wall.row * gang.places.length;
  for (const { x, z, side } of gang.places.slice(0, inRow)) {
    putHere(site, site.kind.thing, x, wall.height, z, side % 2 ? Math.PI / 2 : 0, site.size * site.block);
  }
}

function drawMixer(site, { heap, idle }) {
  const { size, time, number } = site;
  const at = { x: heap.x + 1.05 * size, z: heap.z - heap.towards * 0.1 * size, y: 0 };
  putHere(site, "mudPit", at.x, 0, at.z, 0, size * 0.62);
  const person = { x: at.x + 0.12 * size, z: at.z - heap.towards * 0.42 * size, y: 0, turn: 0 };
  facing(person, at.x, at.z);
  const beat = time * 3 + number;
  drawHere(site, person, jobPose(idle > TIRED ? "watch" : "hoe", beat), number + 9);
}
