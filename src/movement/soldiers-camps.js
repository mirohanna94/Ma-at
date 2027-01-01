// The soldiers' camps beside the cities, and the boats that take companies from one to another. When a company leaves, its men
// walk down to the water with their spears and climb into the boat, and at the other end they walk up to the new camp. Those
// who leave Egypt with somebody whom you sent away go down to the boats in the same way, and don't come back.
import { noteBoat } from "./boats-afloat.js";
import { companiesAt, companies, menIn, onTheRiver, shoots } from "../army/companies.js";
import { citiesWithSoldiers } from "../army/army-season.js";
import { CARGO_DECK } from "../art/sailing-boats.js";
import { underSail } from "../art/sails.js";
import { groundHeight } from "../art/ground.js";
import { addMesh, models, paintedMaterial } from "../art/shapes.js";
import { clamp, lerp } from "../lib/maths.js";
import { CITY_SPOTS, RIVER_END, riverZ, VIEW_MIN_X } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { islandKeepsOff } from "../map/island.js";
import { state } from "../rules/state.js";
import { at, bankOf, bankWork, put, work } from "./bank-work.js";
import { bowAlong, smooth, TURNS_IN } from "./landing.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, drawWalking, landShows, peopleShow, waterTop } from "./river-people.js";

const NUMBERS = 3500; // the first of the numbers that tell these men apart
const ALONG = Array.from({ length: 28 }, (_, i) => (4.6 + Math.floor(i / 2) * 0.8) * (i % 2 ? 1 : -1));
const WALK = 0.55; // how fast they walk
const APART = 0.42; // between one man and the next
const ABOARD = 6; // men drawn on a boat
const SPEED = 5;
const A_MONTH = 40; // seconds that it takes to sail most of a month's way while the pharaoh looks on
const SIZE = 0.38;
const TO_PACK = 5; // seconds to put a tent up or take it down

const camps = bankWork("camps", ALONG, () =>
  [
    ...new Set([...citiesWithSoldiers(), ...onTheRiver().flatMap(({ at: goal, way }) => [goal, way.from])]),
  ].map((city) => ({ id: "camp" + city, city })),
);

let game = null;
let boats = new Map(); // company id → the boat that it's on
let tents = new Map(); // city → { place, up }, which goes on for a little while after the last of them has gone
let exiles = null; // the one who left that has been seen to leave
const hulls = [];
let drawn = 0;

const quay = (place) => bankOf(place, 0.9);
const gate = (place) => at(place, 0.5, 0.5);
const walkTime = ([fromX, fromZ], [toX, toZ]) =>
  (Math.hypot(toX - fromX, toZ - fromZ) + ABOARD * APART) / WALK;

// Men in a line from one place to another. Those who have arrived aren't drawn, because they're in the boat or in the camp.
function file(from, to, seconds, number, load) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 0.01;
  const turn = Math.atan2(to[0] - from[0], to[1] - from[1]);
  for (let i = 0; i < ABOARD; i++) {
    const walked = seconds * WALK - i * APART;
    if (walked < 0) {
      drawAtWork(from[0] + (i % 3) * 0.18, from[1] + Math.floor(i / 3) * 0.2, turn, "guard", number + i, i);
    } else if (walked < length) {
      const share = walked / length;
      drawWalking(
        from[0] + (to[0] - from[0]) * share,
        from[1] + (to[1] - from[1]) * share,
        turn,
        walked,
        number + i,
        { load },
      );
    }
  }
}
const arrived = (from, to, seconds) => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return clamp(Math.floor((seconds * WALK - length) / APART) + 1, 0, ABOARD);
};

// How far from the middle of the river a boat is at each place on its way from one bank to another, as a share of half the river.
const AT_THE_QUAY = 0.72;
const ON_THE_WAY = 0.37;
const wayBetween = (start, startSide, end, endSide) => (x) => {
  const long = Math.abs(end - start);
  const gone = clamp(Math.abs(x - start), 0, long);
  const turnsIn = Math.min(TURNS_IN, long / 3);
  const crosses = smooth(clamp((gone - turnsIn) / Math.max(0.1, long - turnsIn * 2), 0, 1));
  const out = smooth(clamp(Math.min(gone, long - gone) / Math.max(0.1, turnsIn), 0, 1));
  return lerp(startSide, endSide, crosses) * lerp(AT_THE_QUAY, ON_THE_WAY, out);
};

function drawBoat(x, across, way, men, number, time) {
  const outAt = (there) => {
    const keepsOff = islandKeepsOff(there) && islandKeepsOff(there) + 0.5;
    const share = across(there);
    return Math.sign(share) * Math.max(keepsOff, Math.abs(share) * riverHalfWidth(there));
  };
  const hull = (hulls[drawn++] ??= addMesh(models.cedarBoat, paintedMaterial));
  hull.geometry = models[underSail("cedarBoat", "company " + number)];
  const z = riverZ(x) + outAt(x);
  const y = waterTop() + Math.sin(time * 1.4 + number) * 0.02;
  hull.scale.setScalar(SIZE);
  hull.position.set(x, y, z);
  hull.rotation.y = bowAlong(outAt, x, way);
  noteBoat("cedarBoat", x, z, hull.rotation.y, SIZE);
  hull.visible = true;
  const [sin, cos] = [Math.sin(hull.rotation.y), Math.cos(hull.rotation.y)];
  for (let i = 0; i < men; i++) {
    const side = i % 2 ? 0.28 : -0.28;
    const forward = (Math.floor(i / 2) - 1) * 0.75 + 0.1;
    drawAtWork(
      x + (side * cos + forward * sin) * SIZE,
      z + (forward * cos - side * sin) * SIZE,
      hull.rotation.y,
      "sit",
      number + i,
      time + i * 2,
      { y: y + CARGO_DECK * SIZE },
    );
  }
}

// Where the men of a city camp, or would.
const placeOf = (city) => tents.get(city)?.place;

function follow(company) {
  const { id, way, at: goal } = company;
  let boat = boats.get(id);
  if (!boat || boat.goal !== goal) {
    // A saved game opens with them already on the river.
    boat = { from: way.from, goal, age: 0, months: way.months, boarding: way.months === way.of ? 0 : 99 };
    boats.set(id, boat);
  }
  if (boat.months !== way.months) {
    boat.months = way.months;
    boat.age = 0;
  }
  boat.of = way.of;
  boat.here = 1;
}

const xOf = (city) => placeOf(city)?.x ?? CITY_SPOTS[city].x;

function sail(id, boat, seconds, time) {
  const number = NUMBERS + 100 + (id % 40) * 10;
  const from = placeOf(boat.from);
  const to = placeOf(boat.goal);
  const start = from ? quay(from)[0] : boat.start;
  const end = to ? quay(to)[0] : (boat.end ?? start);
  boat.x ??= boat.boarding ? start + (end - start) * ((boat.of - boat.months) / boat.of) : start;
  const way = Math.sign(end - start) || 1;
  const across = wayBetween(start, from?.side ?? to?.side ?? 1, end, to?.side ?? from?.side ?? 1);
  if (from && boat.boarding < walkTime(gate(from), quay(from))) {
    boat.boarding += seconds;
    if (landShows(boat.x)) {
      file(gate(from), quay(from), boat.boarding, number, "spear");
      const men = arrived(gate(from), quay(from), boat.boarding);
      drawBoat(start, across, way, men, number, time);
    }
    return true;
  }
  boat.age += seconds;
  const drifted = 0.9 * (1 - Math.exp(-boat.age / A_MONTH));
  const wants = boat.here ? start + (end - start) * ((boat.of - boat.months + drifted) / boat.of) : end;
  const left = wants - boat.x;
  // She gathers way, and slows down again before the bank.
  const fast = Math.min(SPEED, 0.3 + Math.min(Math.abs(boat.x - start), Math.abs(boat.x - end)));
  boat.x += Math.sign(left) * Math.min(Math.abs(left), fast * seconds);
  if (!boat.here && Math.abs(end - boat.x) < 0.05) {
    boat.ashore = (boat.ashore ?? 0) + seconds;
    if (!to || boat.ashore > walkTime(quay(to), gate(to))) {
      return false;
    }
    if (landShows(boat.x)) {
      file(quay(to), gate(to), boat.ashore, number, "spear");
      drawBoat(end, across, way, 0, number, time);
    }
    return true;
  }
  if (landShows(boat.x)) {
    drawBoat(boat.x, across, way, ABOARD, number, time);
  }
  return true;
}

// Those who left Egypt sail until they are out of sight: up the river to Kush, and down it to everywhere else.
function exilesLeave(seconds, time) {
  const left = state.armies?.left;
  if (left && left !== exiles?.left) {
    exiles = { left, age: 0, boats: clamp(Math.round(left.gone / 100), 1, 4) };
  }
  const place = exiles && placeOf(exiles.left.city);
  if (!place || exiles.gone) {
    return;
  }
  // They wait until somebody is there to see it.
  if (landShows(place.x) || exiles.age) {
    exiles.age += seconds;
  }
  const end = exiles.left.foe === "kush" ? RIVER_END - 1 : VIEW_MIN_X + 1;
  const [start] = quay(place);
  const way = Math.sign(end - start);
  const boarding = walkTime(gate(place), quay(place));
  let still = false;
  for (let i = 0; i < exiles.boats; i++) {
    const number = NUMBERS + 600 + i * 10;
    const since = exiles.age - i * 3;
    const beside = [quay(place)[0] - way * i * 1.5, quay(place)[1]];
    const sailed = Math.max(0, since - boarding - 1) * 1.6;
    const x = beside[0] + way * sailed;
    if ((end - x) * way < 0) {
      continue;
    }
    still = true;
    if (since > 0 && since < boarding && landShows(x)) {
      file(gate(place), beside, since, number, "spear");
    }
    if (landShows(x)) {
      const men = since > 0 ? arrived(gate(place), beside, since) : 0;
      drawBoat(x, wayBetween(beside[0], place.side, end, place.side), way, men, number, time);
    }
  }
  exiles.gone = !still;
}

// What they do in each month: drill, shoot at targets, mend and wash, and sit round the fire.
function campLife(place, list, time, up) {
  const { month } = workAt(place.x);
  const size = clamp(Math.ceil(menIn(list) / 100), 0, 4);
  const beat = time * 3 + place.x;
  const tent = Math.max(0.01, up);
  put("camp", place, -0.95, 0.8, 0.2, tent);
  if (size > 1) {
    put("camp", place, 0.15, 1, -0.15, tent);
  }
  if (size > 3) {
    put("camp", place, 1.2, 0.85, -0.4, tent);
  }
  put("shieldRack", place, -1.15, -0.45, 0.3, tent);
  put("standard", place, 1.15, -0.45, Math.PI / 2, tent);
  if (up < 1 || !peopleShow(place.x, 5)) {
    return;
  }
  put("campFire", place, 0.05, 0.1);
  const number = NUMBERS + 700 + (list[0]?.id ?? 0) * 12;
  const bows = list.some(shoots);
  const spears = list.some((company) => !shoots(company));
  const men = Math.min(6, 2 + size);
  drawCarrier(at(place, -1.3, -0.75), at(place, 1.3, -0.75), number, time, "spear", { speed: 0.4 });
  if (month === 4) {
    for (let i = 0; i < men; i++) {
      const turn = (i / men) * 6.28 + 0.4;
      const [along, away] = [0.05 + Math.sin(turn) * 0.42, 0.1 + Math.cos(turn) * 0.36];
      work(
        place,
        along,
        away,
        [0.05 - along, 0.1 - away],
        i % 3 ? "sit" : "talk",
        number + 1 + i,
        beat + i * 3,
      );
    }
    return;
  }
  if (month === 3) {
    drawCarrier(at(place, 0.4, 0.3), bankOf(place, 0.2), number + 1, time, "basket");
    work(place, -0.4, -0.1, [1, 0.4], "sit", number + 2, beat);
    work(place, 0.55, 0.1, [-1, 0], "talk", number + 3, beat);
    work(place, -0.75, -0.4, [-1, 0], "mould", number + 4, beat);
    return;
  }
  // Spearmen hit straw men, and archers shoot at targets. Where there are both, they do it side by side.
  const lines = Math.max(1, Math.min(3, size));
  for (let i = 0; i < lines; i++) {
    const archer = bows && (!spears || i % 2 === 1);
    const along = -0.55 + i * 0.55;
    if (archer) {
      put("target", place, along, 0.02);
      work(place, along, -0.7, [0, 1], "draw", number + 1 + i, beat + i * 2);
    } else {
      put("strawMan", place, along, -0.2);
      work(place, along, -0.52, [0, 1], "maul", number + 1 + i, beat + i * 1.7);
    }
  }
  work(place, 0.75, 0.05, [-1, -0.5], month === 1 ? "talk" : "watch", number + 6, beat);
}

export function animateCamps(seconds, time) {
  if (game !== state) {
    game = state;
    boats = new Map();
    tents = new Map();
    exiles = state.armies?.left ? { left: state.armies.left, gone: true } : null;
    camps.places().forEach((place) => tents.set(place.city, { place, up: 1 }));
  }
  hulls.forEach((hull) => (hull.visible = false));
  drawn = 0;
  if (!state.armies) {
    return;
  }
  // They get a place as soon as somebody is on the way there, so that the boat knows where to land.
  camps.places().forEach((place) => {
    const known = tents.get(place.city);
    tents.set(place.city, { up: known?.up ?? 0, place });
  });
  for (const boat of boats.values()) {
    boat.here = 0;
  }
  companies()
    .filter((company) => company.way)
    .forEach(follow);
  for (const [id, boat] of boats) {
    boat.start ??= xOf(boat.from);
    boat.end = xOf(boat.goal);
    if (!sail(id, boat, seconds, time)) {
      boats.delete(id);
    }
  }
  exilesLeave(seconds, time);
  const awaited = new Set([...boats.values()].filter((boat) => !boat.here).map(({ goal }) => goal));
  for (const [city, camp] of tents) {
    const list = companiesAt(city);
    const stands = list.length > 0;
    camp.up = clamp(camp.up + ((stands ? 1 : -1) * seconds) / TO_PACK, 0, 1);
    if (
      !stands &&
      !camp.up &&
      ![...boats.values()].some(({ from }) => from === city) &&
      exiles?.gone !== false
    ) {
      tents.delete(city);
    } else if (landShows(camp.place.x)) {
      // The first to arrive at an empty place only begin on the tents once they're ashore.
      campLife(camp.place, awaited.has(city) && camp.up < 1 ? [] : list, time, camp.up);
    }
  }
}

// Where the camps are, for the labels and for trying things out.
export const campsNow = () => [...tents].map(([city, { place }]) => ({ city, place }));

/** Where poles can stand at the two ends of every camp whose tents are up. */
export const campsStanding = () =>
  new Map(
    [...tents]
      .filter(([, { up }]) => up >= 1)
      .map(([city, { place }]) => [
        city,
        [-1.75, 1.6].map((along) => {
          const [x, z] = at(place, along, 0.35);
          return [x, groundHeight(x, z), z];
        }),
      ]),
  );
