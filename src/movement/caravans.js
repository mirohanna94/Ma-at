// As a month turns, a few donkeys leave the gold mine and each city, load a boat at the river and go home again.
// Traders cross the desert at the same time, once there are wells to stop at. Between one month and the next there are none on the way: it is never a constant line.
import { isSeenAsHeld } from "./raid-clock.js";
import { berth, headingOf, hullSize, sail } from "./river-traffic.js";
import { cityModels } from "../art/city-models.js";
import { drawSmall } from "../art/small-scenes.js";
import { sailPace, underSail } from "../art/sails.js";
import { putThing, putWalking } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { DESERT_PLACES, wayToFields } from "../map/desert-spots.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth, standsOnIsland } from "../map/river-shape.js";
import { atLanding } from "../map/river-life-spots.js";
import { hatesKing } from "../rules/cities.js";
import { desertShare, desertStage } from "../rules/desert.js";
import { landMemory } from "../rules/land.js";
import { crewsAt } from "../rules/city-crews.js";
import { seamOf } from "../mines/mines.js";
import { LANDINGS } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { monthHasTurned, workAt } from "./river-clock.js";
import { roadZ } from "./road.js";
import { drawAtWork, drawWalking, landShows, peopleShow, standingHeight, waterTop } from "./river-people.js";

const PACE = 0.75;
const BETWEEN_DONKEYS = 0.55;
const LOADING = 6;
const MOST_DONKEYS = 4;
const BOAT_GOES = 24;
const MOST_TRADERS = 5;

let caravans = [];

// How many hundreds dig at the mine decides how much gold there is to fetch. A mine that yields less sends fewer.
const copperDonkeys = () => Math.min(MOST_DONKEYS, state.at.copper || 0);
const mineDonkeys = () => Math.min(MOST_DONKEYS, state.at.mine || 0);

function cityDonkeys(index) {
  const city = state.cities[index];
  const size = landMemory().cities[index]?.size ?? 0;
  // A city that an enemy holds, or that hates the pharaoh, sends nothing.
  return city.dead || isSeenAsHeld(city) || hatesKing(city)
    ? 0
    : clamp(1 + Math.floor(size / 13), 1, MOST_DONKEYS - 1);
}

export function pathFrom(start, side, landingX) {
  const [startX] = start[start.length - 1];
  const roadAt = (x) => [x, roadZ(x, side)];
  const points = [...start];
  const steps = Math.max(1, Math.round(Math.abs(landingX - startX) / 0.8));
  for (let i = 0; i <= steps; i++) {
    points.push(roadAt(startX + ((landingX - startX) * i) / steps));
  }
  return points;
}

export function measured(points) {
  const marks = [0];
  for (let i = 1; i < points.length; i++) {
    marks.push(marks[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  return { points, marks, length: marks[marks.length - 1] };
}

export function onPath({ points, marks }, walked) {
  let i = 1;
  while (i < points.length - 1 && marks[i] < walked) {
    i++;
  }
  const share = clamp((walked - marks[i - 1]) / (marks[i] - marks[i - 1] || 1), 0, 1);
  const [fromX, fromZ] = points[i - 1];
  const [toX, toZ] = points[i];
  return {
    x: fromX + (toX - fromX) * share,
    z: fromZ + (toZ - fromZ) * share,
    dx: toX - fromX,
    dz: toZ - fromZ,
  };
}

function setOut(name, start, side, landingX, donkeys, load) {
  if (!donkeys) {
    return;
  }
  const { season } = workAt(landingX);
  const edge = season === 0 ? fieldEdge(landingX) + 0.25 : riverHalfWidth(landingX) + 0.4;
  const points = pathFrom(start, side, landingX);
  points.push([landingX, riverZ(landingX) + side * edge]);
  caravans.push({
    ...measured(points),
    side,
    donkeys,
    load,
    landingX,
    number: 3000 + caravans.length * 12,
    // They don't all start at once, and some are late.
    age: -unevenness(landingX, state.turn * 4 + state.aud) * 16,
    name,
  });
}

function landingNear(x, side) {
  for (let away = 6; away < 11; away += 0.5) {
    if (!atLanding(x - away, side, 0.6)) {
      return x - away;
    }
  }
  return x - 6;
}

function sendCaravans() {
  caravans = [];
  // Down the whole of the gold road to the river.
  // Refiners get their gold by a boat of their own, in metal-boats.js, and so does all of the copper.
  setOut("copper", seamOf("copper").track.slice(0, -1), 1, LANDINGS.copper, copperDonkeys(), "copper");
  setOut("mine", seamOf("gold").track.slice(0, -1), 1, LANDINGS.gold, mineDonkeys(), "gold");
  state.cities.forEach((city, index) => {
    const { x, z } = cityModels[index];
    // From the island everything goes by boat.
    if (x === undefined || standsOnIsland(x, z)) {
      return;
    }
    const side = z > riverZ(x) ? 1 : -1;
    const gate = riverZ(x) + side * (Math.abs(z - riverZ(x)) - 1.15);
    setOut("city" + index, [[x, gate]], side, landingNear(x, side), cityDonkeys(index), "goods");
  });
}

// From the wells to the edge of the fields and back again. Different places send somebody each month.
function sendTraders() {
  const settled = DESERT_PLACES.map((place, index) => index).filter((index) => desertStage(index) > 1);
  const companies = Math.min(MOST_TRADERS, Math.ceil(desertShare() * MOST_TRADERS), settled.length);
  const month = state.turn * 4 + state.aud;
  for (let i = 0; i < companies; i++) {
    const index = settled[(month + i * 2) % settled.length];
    const points = wayToFields(DESERT_PLACES[index]);
    if (caravans.some(({ name }) => name === "desert" + index)) {
      continue;
    }
    caravans.push({
      ...measured(points),
      donkeys: 2 + Math.floor((desertStage(index) - 1) / 2) + (i % 2),
      number: 3300 + index * 12,
      age: -unevenness(index, month) * 20,
      name: "desert" + index,
    });
  }
}

const BOAT_SIZE = 0.3;
const FASTEST = 1.6;

// Tied up until everything is on board. Then she goes down the river with the others, and is gone round the next bend.
function drawBoat(caravan, sailed, loaded, seconds) {
  const { landingX, side, load, donkeys, name } = caravan;
  const { season } = workAt(landingX);
  const [long, wide] = hullSize("felucca", BOAT_SIZE);
  const leaving = clamp(BOAT_GOES - sailed, 0, 1);
  if (leaving <= 0) {
    return;
  }
  const d = season === 0 ? fieldEdge(landingX) - 0.25 : riverHalfWidth(landingX) - 0.12;
  let { boatX } = caravan;
  let away = side * d;
  let turn = -Math.PI / 2 + (riverZ(landingX + 0.5) - riverZ(landingX - 0.5)) * -0.8;
  if (!sailed || boatX === undefined) {
    boatX = berth("caravan " + name, { x: landingX, side, half: long, wide, d });
    if (boatX === null) {
      return;
    }
  } else {
    const speed = -Math.min(FASTEST, 0.15 + sailed * 0.15) * sailPace("caravan " + name);
    const ship = sail("caravan " + name, { x: boatX, d: away, speed, long, wide, seconds });
    boatX = ship.x;
    away = ship.d;
    turn = headingOf(ship, -1);
  }
  caravan.boatX = boatX;
  const y = waterTop() + 0.03;
  const z = riverZ(boatX) + away;
  putThing(underSail("felucca", "caravan " + name), boatX, y, z, turn, BOAT_SIZE * leaving);
  for (let i = 0; i < Math.round(loaded * donkeys); i++) {
    const kind = load === "gold" ? "sack" : i % 2 ? "pot" : "sack";
    putThing(kind, boatX - 0.16 + i * 0.12, y + 0.16, z, 0, leaving);
  }
}

export function drawDonkey(at, back, walked, moving) {
  const way = back ? -1 : 1;
  const step = moving ? Math.abs(Math.sin(walked * 9)) * 0.014 : 0;
  const y = standingHeight(at.x, at.z) + step;
  const turn = -Math.atan2(at.dz * way, at.dx * way);
  if (moving) {
    putWalking("donkey", at.x, y, at.z, turn, walked * way);
  } else {
    putThing("donkey", at.x, y, at.z, turn);
  }
}

function animateCaravan(caravan, seconds, time) {
  const { length, donkeys, number, age, landingX, load } = caravan;
  const line = donkeys * BETWEEN_DONKEYS + 0.5;
  const [startX] = caravan.points[0];
  const there = (length + line) / PACE;
  const back = age > there + LOADING;
  const home = (age - there - LOADING) * PACE;
  const loaded = clamp((age - there) / LOADING, 0, 1);
  if (landingX !== undefined && load !== "copper" && !(load === "gold" && crewsAt("refine"))) {
    drawBoat(caravan, Math.max(0, age - there - LOADING), loaded, seconds);
  }
  if (!peopleShow(landingX ?? startX, 9)) {
    return;
  }
  // The driver walks in front, then the donkeys, and somebody with a stick behind them.
  for (let i = 0; i <= donkeys + 1; i++) {
    const behind = i * BETWEEN_DONKEYS;
    const out = Math.min(length - behind * 0.8, age * PACE - behind);
    const walked = back ? length - behind * 0.8 - Math.max(0, home - i * 0.2) : out;
    if (walked <= 0) {
      continue;
    }
    const at = onPath(caravan, walked);
    const moving = back || out < length - behind * 0.8 - 0.01;
    if (i > 0 && i <= donkeys) {
      drawDonkey(at, back, walked, moving);
      continue;
    }
    const way = back ? -1 : 1;
    const turn = Math.atan2(at.dx * way, at.dz * way);
    if (moving) {
      drawWalking(at.x, at.z, turn, back ? -walked : walked, number + i, { load: i ? "stick" : undefined });
    } else {
      drawAtWork(at.x, at.z, turn, "talk", number + i, time * 3 + i);
    }
  }
}

export function animateCaravans(seconds, time) {
  if (monthHasTurned()) {
    sendCaravans();
    sendTraders();
  }
  for (const caravan of caravans) {
    caravan.age += seconds;
    if (caravan.age > 0 && landShows(caravan.landingX ?? caravan.points[0][0])) {
      drawSmall(() => animateCaravan(caravan, seconds, time), 0.6);
    }
  }
  caravans = caravans.filter((caravan) => caravan.age < (caravan.length * 2) / PACE + 40);
}
