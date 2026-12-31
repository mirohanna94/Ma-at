// How people get from the streets of a city to a scene on the open ground beside it, and back. In the streets everybody is as
// small as those who live there, and out in the country people are bigger, so they grow on the way out, a little with every
// step. The scene itself knows nothing about that. It gets a way that is longer than the real one, because small people take
// small steps, and `toLand` says where on that way somebody really is, and how big.
import { cityCovers, insideAHouse } from "../art/great-city.js";
import { COUNTRY } from "../art/small-scenes.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { findWay } from "../movement/find-way.js";
import { blockedAround } from "../movement/town-ways.js";
import { smooth, waitingSpot } from "./acting.js";

const IN_THE_CITY = CITIZEN_SIZE / COUNTRY;
const GROWS_OVER = 1.9; // so far from the city they are as big as everybody else, on the land, if there's room for that
const PIECE = 0.05; // of a way, on the land
const STAGE = { halfWide: 0.98, back: -1.05, front: 0.85 }; // nobody walks through the scene itself
const DEEP_IN = 0.02; // how far inside the edge of the city they appear, in the size of a city
const NEAR_ENOUGH = [1.1, 1.4, 1.8, 2.2, 2.7, 3.3, 4, 4.8];
const AROUND = Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU), Math.cos((i / 8) * TAU)]);
const GETS_THERE = 1.4;
const DIRECTIONS = 40;
const MOST_TRIES = 10;
const SIDE_BY_SIDE = 0.24; // how far from the middle of the way people walk
const MOST_WALK = 14;
const APART = 0.45; // between where the two sides come from

const inAStreet = (x, z) => cityCovers(x, z, -DEEP_IN) && !insideAHouse(x, z);

/** Says of a place in the scene whether somebody can't walk there. */
export function groundAround(place, name) {
  const land = blockedAround(place, [name]);
  return (x, z) => {
    const spot = [place.x + x * COUNTRY, place.z + z * COUNTRY];
    return cityCovers(...spot) ? insideAHouse(...spot) : land(...spot);
  };
}

const long = (points) =>
  points.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - points[i][0], z - points[i][1]), 0);

// Where somebody could come from, those nearest to `to` first. If there's a house between them and the player, so much the better.
function starts(place, to, blocked, isGood) {
  const all = [];
  for (const far of NEAR_ENOUGH) {
    for (let i = 0; i < DIRECTIONS; i++) {
      const angle = ((i + ((far * 5) % 1)) / DIRECTIONS) * TAU;
      const [x, z] = [(Math.sin(angle) * far) / COUNTRY, (Math.cos(angle) * far) / COUNTRY];
      const [landX, landZ] = [place.x + x * COUNTRY, place.z + z * COUNTRY];
      if (!blocked(x, z) && isGood(landX, landZ)) {
        const isHidden = insideAHouse(landX, landZ + 0.1) || insideAHouse(landX, landZ + 0.18);
        all.push({ at: [x, z], score: Math.hypot(x - to[0], z - to[1]) - (isHidden ? 1.2 : 0) });
      }
    }
  }
  return all.sort((one, other) => one.score - other.score);
}

// `fromOpenGround` is for places too far from any street. There everybody stands and waits from the start, and stays when it's
// over, because nobody may appear out of nothing.
const onStage = (x, z) => Math.abs(x) < STAGE.halfWide && z > STAGE.back && z < STAGE.front;

// findWay looks where it puts its points, and between them it may cut a corner. Here somebody walks all of it.
function isClear(place, points, blocked) {
  for (let i = 1; i < points.length; i++) {
    const [[x0, z0], [x1, z1]] = [points[i - 1], points[i]];
    const many = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.06);
    for (let step = 0; step <= many; step++) {
      const [x, z] = [lerp(x0, x1, step / many), lerp(z0, z1, step / many)];
      const inTown = cityCovers(place.x + x * COUNTRY, place.z + z * COUNTRY);
      const beside = SIDE_BY_SIDE * (inTown ? IN_THE_CITY : 1);
      if (AROUND.some(([dx, dz]) => blocked(x + dx * beside, z + dz * beside))) {
        return false;
      }
    }
  }
  return true;
}

function wayFromAStreet(place, to, isBlocked, blocked, not) {
  const spots = starts(place, to, isBlocked, inAStreet)
    .filter(({ at }) => !not || Math.hypot(at[0] - not[0], at[1] - not[1]) * COUNTRY > APART)
    .slice(0, MOST_TRIES);
  for (const { at } of spots) {
    const points = findWay(at, to, isBlocked, 2);
    if (points && long(points) < MOST_WALK && isClear(place, points, blocked)) {
      return points;
    }
  }
  return null;
}

// Where they wait if no street is near enough.
const WAITS = [3.5, 3, 2.5, 2.1, 1.8];
function wayOverOpenGround(place, to, blocked) {
  const side = Math.sign(to[0]);
  let best = null;
  let least = Infinity;
  for (const z of [0.2, 0.7, -0.4, 1.1, 1.5, -0.8, -1.2]) {
    for (const far of WAITS) {
      const start = [side * far, z];
      const stands = Array.from({ length: 5 }, (_, number) => waitingSpot(start, number));
      const walks = [start, ...stands].flatMap(([fromX, fromZ]) =>
        Array.from({ length: 16 }, (_, i) => [lerp(fromX, to[0], i / 15), lerp(fromZ, to[1], i / 15)]),
      );
      walks.push(...walks.flatMap(([x, z]) => [-0.2, 0.2].map((aside) => [x, z + aside])));
      const count = (spots) => spots.filter((spot) => blocked(...spot)).length;
      const inHouses = stands.filter(([atX, atZ]) =>
        insideAHouse(place.x + atX * COUNTRY, place.z + atZ * COUNTRY),
      ).length;
      const inTheWay = inHouses * 1000 + count(stands) * 40 + count(walks);
      if (inTheWay < least) {
        least = inTheWay;
        best = [start, to];
      }
    }
  }
  return best;
}

/** Goes back along a way from the scene, and makes it longer where people are small. */
function stretched(place, points) {
  const pieces = [];
  const back = [...points].reverse();
  let scene = back[0];
  let outside = Infinity; // how far it still is to the edge of the city
  for (let i = 1; i < back.length; i++) {
    const [[x0, z0], [x1, z1]] = [back[i - 1], back[i]];
    const many = Math.max(1, Math.ceil((Math.hypot(x1 - x0, z1 - z0) * COUNTRY) / PIECE));
    for (let step = i === 1 ? 0 : 1; step <= many; step++) {
      pieces.push({ land: [lerp(x0, x1, step / many), lerp(z0, z1, step / many)] });
    }
  }
  for (const piece of [...pieces].reverse()) {
    const [x, z] = piece.land;
    outside = cityCovers(place.x + x * COUNTRY, place.z + z * COUNTRY) ? 0 : outside + PIECE;
    piece.outside = outside;
  }
  // Slowly, so that two people who carry something together stay about as big as each other.
  const growsOver = Math.min(GROWS_OVER, pieces[0].outside);
  for (const piece of pieces) {
    piece.size = piece.outside ? IN_THE_CITY ** (1 - clamp(piece.outside / growsOver, 0, 1)) : IN_THE_CITY;
  }
  // Nobody shrinks again on the way out, and in the scene everybody is as big as they should be.
  let most = 1;
  for (const piece of pieces) {
    most = piece.size = Math.min(most, piece.size);
  }
  pieces.forEach((piece, i) => {
    if (i) {
      const before = pieces[i - 1];
      const much = (piece.size + before.size) / 2;
      scene = [0, 1].map((n) => scene[n] + (piece.land[n] - before.land[n]) / much);
    }
    piece.at = scene;
  });
  return pieces;
}

// Only the corners, so that people don't take a new step for every piece.
const cornersOf = (pieces) =>
  pieces
    .filter(({ at }, i) => {
      if (!i || i === pieces.length - 1) {
        return true;
      }
      const [before, after] = [pieces[i - 1].at, pieces[i + 1].at];
      const turn = (at[0] - before[0]) * (after[1] - at[1]) - (at[1] - before[1]) * (after[0] - at[0]);
      return Math.abs(turn) > 1e-5;
    })
    .map(({ at }) => at)
    .reverse();

export function streetWays(place, name) {
  const blocked = groundAround(place, name);
  const near = { left: [-1.05, 0.12], right: [1.05, 0.12] };
  // Several people walk side by side, so there has to be some room to the next wall, and less of it in the streets.
  const isTight = (x, z) => {
    const spot = [place.x + x * COUNTRY, place.z + z * COUNTRY];
    const room = 0.42 * COUNTRY * (cityCovers(...spot) ? IN_THE_CITY : 1);
    return AROUND.some(([dx, dz]) => insideAHouse(spot[0] + dx * room, spot[1] + dz * room));
  };
  const isBlocked = (x, z) => onStage(x, z) || blocked(x, z) || isTight(x, z);
  let left = wayFromAStreet(place, near.left, isBlocked, blocked);
  let right = wayFromAStreet(place, near.right, isBlocked, blocked, left?.[0]);
  // One street has to do for both sides if there's no other.
  right ??= left && wayFromAStreet(place, near.right, isBlocked, blocked);
  const fromOpenGround = !left || !right;
  if (fromOpenGround) {
    left = wayOverOpenGround(place, near.left, blocked);
    right = wayOverOpenGround(place, near.right, blocked);
  }
  const both = [left, right].map((points) => stretched(place, points));
  const pieces = { left: both[0], right: both[1] };

  /** From a place in the scene to { x, z, size }: where it really is, seen from the middle, and how big things are there.
   * `side` is whose way it belongs to, because the two may cross. */
  const toLand = (x, z, side) => {
    const offStage = Math.hypot(
      Math.max(0, Math.abs(x) - STAGE.halfWide),
      Math.max(0, z - STAGE.front, STAGE.back - z),
    );
    if (!side || !offStage || fromOpenGround) {
      return { x, z, size: 1 };
    }
    let best = null;
    let least = Infinity;
    for (const piece of pieces[side]) {
      const far = (piece.at[0] - x) ** 2 + (piece.at[1] - z) ** 2;
      if (far < least) {
        least = far;
        best = piece;
      }
    }
    const { at, land, size } = best;
    // Whoever leaves the scene where the way doesn't begin gets to it little by little.
    const share = smooth(offStage / GETS_THERE);
    return {
      x: lerp(x, land[0] + (x - at[0]) * size, share),
      z: lerp(z, land[1] + (z - at[1]) * size, share),
      size: size ** share,
    };
  };
  return { left: cornersOf(both[0]), right: cornersOf(both[1]), toLand, blocked, fromOpenGround };
}
