// The people who make papyrus, on the bank beside their own city. Each month of a season has its own work: the reeds are
// cut, the strips are laid and pressed, the sheets dry in the sun, and the rolls go down to a boat.
import { cityModels } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ, SITE_SPOTS, VIEW_MAX_X, VIEW_MIN_X } from "../map/geography.js";
import { freeLand, unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { crewsOf } from "../rules/city-crews.js";
import { state } from "../rules/state.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, landShows, peopleShow, waterTop } from "./river-people.js";
import { landIsFree } from "./river-yards.js";

// How far along the river from the city's gate they may settle, best first. Gold and weapons are worked at 3.6 and 5.5.
const BESIDE = [-5.6, -6.6, -7.6, -8.6, 8.2, 9.2, 10.2];
const HALF_WIDTH = 1.35;
const HALF_DEPTH = 1.05;
const BEYOND_THE_FIELDS = 1.25;
const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const REEDS = 14;
const MOST_SHEETS = 24;

let places = [];

function placeFor(city) {
  const model = cityModels[city];
  const side = model.z > riverZ(model.x) ? 1 : -1;
  const spots = BESIDE.map((along) => {
    const x = model.x + along;
    return { x, side, z: riverZ(x) + side * (fieldEdge(x) + BEYOND_THE_FIELDS) };
  }).filter(({ x }) => x > VIEW_MIN_X && x < VIEW_MAX_X);
  const built = [...state.built, state.site]
    .map((building) => SITE_SPOTS[building?.at])
    .filter((site) => site && site.s === side);
  const clear = (spot) =>
    freeLand(spot.x, spot.z, HALF_WIDTH, HALF_DEPTH) &&
    built.every((site) => Math.abs(site.x - spot.x) > 3) &&
    places.every((other) => other.side !== side || Math.abs(other.x - spot.x) > 3);
  return (
    spots.find((spot) => clear(spot) && landIsFree(spot, HALF_WIDTH, HALF_DEPTH)) ||
    spots.find(clear) ||
    spots[0]
  );
}

let placesKey = "";
// Nobody moves in the middle of a season. A place is chosen again when the season turns or the crews change.
function findPlaces() {
  const crews = crewsOf("scrolls");
  const key = [state.turn, state.reign, ...crews.map((crew) => crew.id)].join();
  if (key === placesKey) {
    return;
  }
  placesKey = key;
  const before = places;
  places = [];
  for (const crew of crews) {
    const known = before.find((place) => place.id === crew.id && place.city === crew.city);
    const stays = known && landIsFree(known, HALF_WIDTH, HALF_DEPTH);
    places.push({ ...(stays ? known : placeFor(crew.city)), id: crew.id, city: crew.city });
  }
}

export const papyrusStandsOn = (x, side) =>
  places.some((place) => place.side === side && Math.abs(place.x - x) < HALF_WIDTH + 1.2);

const at = ({ x, z, side }, along, away) => [x + along, z + side * away];
function put(name, place, along, away, turn = 0, size = 1, lift = 0.02) {
  const [x, z] = at(place, along, away);
  putThing(name, x, groundHeight(x, z) + lift, z, turn, size);
}
function work(place, along, away, [lookAlong, lookAway], job, number, beat) {
  const [x, z] = at(place, along, away);
  drawAtWork(x, z, Math.atan2(lookAlong, place.side * lookAway), job, number, beat);
}

// The reeds stand in the shallows. `cut` is how many of the clumps are down, and what's left grows until the next flood.
function reedBed(place, cut, grown, time) {
  for (let i = 0; i < REEDS; i++) {
    const x = place.x - HALF_WIDTH + 0.1 + (i % 7) * 0.4 + unevenness(i, 1) * 0.12;
    const away = riverHalfWidth(x) - 0.12 + Math.floor(i / 7) * 0.24 + unevenness(i, 2) * 0.08;
    const z = riverZ(x) + place.side * away;
    const y = Math.max(groundHeight(x, z), waterTop() - 0.12);
    if (i < cut) {
      putThing("papyrusStubble", x, y + 0.05, z, i);
    } else {
      const sway = Math.sin(time * 1.1 + x * 2 + i) * 0.05;
      putThing("papyrusReeds", x, y, z, i * 1.3, [1, grown * (0.9 + unevenness(i, 3) * 0.25), 1], sway);
    }
  }
}

const sheetAt = (i) => [-1.05 + (i % 6) * 0.42, -0.7 + Math.floor(i / 6) * 0.36];

function drawSheets(place, count, name) {
  for (let i = 0; i < count; i++) {
    const [along, away] = sheetAt(i);
    put(name(i), place, along, away, (unevenness(i, 4) - 0.5) * 0.16, 1.08);
  }
}

function bundles(place, count) {
  for (let i = 0; i < count; i++) {
    const row = i % 6 < 3 ? i % 6 : (i % 6) - 3 + 0.5;
    const level = Math.floor(i / 3) * 0.085;
    put("papyrusBundle", place, 0.7, -0.35 + (row - 1) * 0.17, 0, 1, 0.02 + level);
  }
}

const bankOf = (place, along) => {
  const x = place.x + along;
  return [x, riverZ(x) + place.side * (riverHalfWidth(x) + 0.42)];
};

function cutReeds(place, number, time, done) {
  reedBed(place, Math.floor(done * REEDS), 1, time);
  bundles(place, Math.floor(done * 9));
  const beat = time * 3 + number;
  const next = Math.min(6, Math.floor(done * REEDS) % 7);
  for (const [i, along] of [next * 0.4 - 1.15, ((next + 3) % 7) * 0.4 - 1.15].entries()) {
    const [x, z] = bankOf(place, along);
    drawAtWork(x, z, place.side > 0 ? Math.PI : 0, "sickle", number + i, beat + i * 2);
  }
  drawCarrier(bankOf(place, 0.2), at(place, 0.3, -0.35), number + 2, time, "sheaf");
  drawCarrier(bankOf(place, 1.1), at(place, 1.15, -0.2), number + 3, time + 4, "sheaf");
  work(place, 0.15, 0.55, [0.4, -1], "talk", number + 4, beat);
}

function layStrips(place, number, time, done) {
  reedBed(place, REEDS, 1, time);
  bundles(place, Math.ceil((1 - done) * 9));
  const beat = time * 3 + number;
  for (let i = 0; i < 2; i++) {
    put("papyrusTable", place, -0.95 + i * 0.85, -0.55);
    work(place, -0.95 + i * 0.85, -0.18, [0, -1], "mould", number + i, beat + i * 2);
  }
  for (let i = 0; i < Math.ceil(done * 6); i++) {
    put("papyrusPress", place, -1.05 + (i % 3) * 0.5, 0.45 + Math.floor(i / 3) * 0.42);
  }
  // One peels the stalks, and one beats the sheets flat.
  work(place, 0.72, 0.25, [0, -1], "sit", number + 2, beat);
  work(place, 0.42, 0.62, [-1, 0], "maul", number + 3, beat + 3);
  drawCarrier(bankOf(place, 1.15), at(place, 1.1, 0.4), number + 4, time, "waterYoke");
}

function dryInTheSun(place, number, time, done) {
  reedBed(place, REEDS - 5, 0.55, time);
  const out = Math.ceil(clamp(done * 1.4, 0.1, 1) * MOST_SHEETS);
  const dry = Math.floor(clamp((done - 0.35) * 1.6, 0, 1) * MOST_SHEETS);
  drawSheets(place, out, (i) => (i < dry ? "papyrusSheet" : "papyrusSheetWet"));
  const beat = time * 3 + number;
  const [along, away] = sheetAt(Math.min(MOST_SHEETS - 1, out));
  work(place, along, away + 0.32, [0, -1], "mould", number, beat);
  const [turned, turnedAway] = sheetAt((Math.floor(time / 9) * 5) % out);
  work(place, turned + 0.2, turnedAway + 0.2, [-0.3, -1], "mould", number + 1, beat + 2);
  work(place, -1.25, 0.95, [1, -0.5], "sit", number + 2, beat);
  drawCarrier(at(place, 1.2, 0.9), at(place, 0.9, -0.85), number + 3, time, "basket");
}

function rollAndLoad(place, number, time, done) {
  reedBed(place, 0, 0.8, time);
  drawSheets(place, Math.ceil((1 - done) * MOST_SHEETS * 0.7), () => "papyrusSheet");
  const stacks = Math.ceil(done * 6);
  for (let i = 0; i < stacks; i++) {
    put("papyrusRolls", place, 0.55 + (i % 3) * 0.32, 0.72 + Math.floor(i / 3) * 0.27, 0, 1.15);
  }
  const beat = time * 3 + number;
  work(place, 0.35, 0.35, [0.3, 1], "mould", number, beat);
  work(place, 0.95, 0.35, [0, 1], "mould", number + 1, beat + 2);
  work(place, 1.35, 0.55, [-1, 0.3], "write", number + 2, beat);
  drawCarrier(at(place, 1.15, 0.25), bankOf(place, 0.9), number + 3, time, "basket");
  // The boat that will take them to the palace.
  const x = place.x + 0.9;
  const z = riverZ(x) + place.side * (riverHalfWidth(x) - 0.42);
  const y = waterTop() + Math.sin(time * 1.3) * 0.012;
  putThing("canoe", x, y, z, Math.PI / 2, [1.6, 1.3, 1.6]);
  for (let i = 0; i < Math.ceil(done * 3); i++) {
    putThing("papyrusRolls", x - 0.3 + i * 0.3, y + 0.09, z, 0, 0.9);
  }
}

const MONTHS_WORK = [cutReeds, layStrips, dryInTheSun, rollAndLoad];

export function animatePapyrus(time) {
  findPlaces();
  places.forEach((place, index) => {
    if (!landShows(place.x) || !peopleShow(place.x, 6)) {
      return;
    }
    const { month, age } = workAt(place.x);
    const done = clamp(age / A_MONTH, 0.05, 1);
    MONTHS_WORK[month - 1](place, 2600 + index * 8, time + index * 7, done);
  });
}
