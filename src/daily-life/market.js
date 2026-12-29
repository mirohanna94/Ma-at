// The market outside a city. Sellers sit behind their mats, as in the tombs of the Old Kingdom, and people come from their
// houses with grain to pay for what they need. They argue about the price, agree, laugh, and carry it home. Somebody weighs
// copper against stones. Porters bring baskets up from the boat (goods-boat.js), or from the villages.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { manLook, townLook, womanLook, workerLook } from "../movement/looks.js";
import { HAGGLE_ROUND, WEIGHED_AT } from "../movement/poses.js";
import { drawAtWork, drawWalking, peopleShow, standingHeight } from "../movement/river-people.js";
import { blockedAround, doorsNear, visitNow, wayBetween } from "../movement/town-ways.js";
import { quayOf } from "./goods-boat.js";
import { mayLook, placeFor } from "./places.js";

const PACE = 0.42;
const STAY = 40; // seconds
const HOME = 4;
const APART = 0.98;
const FROM_THE_MAT = 0.35;
const BEATS = 3; // in a second

const PITCHES = [
  { goods: "weigh", col: 0, row: 0, buys: undefined },
  { goods: "bread", col: 1, row: 1, buys: "breadBasket", thing: "breadOnMat" },
  { goods: "beer", col: 1, row: 0, buys: "carriedJar", thing: "jarsInStand" },
  { goods: "fish", col: 0, row: 1, buys: "basket", thing: "fishOnMat" },
  { goods: "cloth", col: 2, row: 0, buys: "basket", thing: "clothOnMat" },
  { goods: "greens", col: 2, row: 1, buys: "fruitBasket", thing: "greensOnMat" },
];
const WIDE = { halfWide: 1.95, halfDeep: 0.82, cols: 3 };
const NARROW = { halfWide: 1.42, halfDeep: 0.82, cols: 2 };
// Where there's only a strip of land between the walls and the fields.
const ONE_ROW = { halfWide: 1.85, halfDeep: 0.44, cols: 3, rows: 1 };
const SMALL = { halfWide: 0.95, halfDeep: 0.82, cols: 1 };

const known = new Map();

// Goods grow scarce in a hungry year, and in a city that has lost its people.
export function marketSize(index) {
  const { size } = landMemory().cities[index];
  const pitches =
    3 + Math.floor(size / 8) - (state.hungryYear ? 2 : 0) - (state.cities[index].folk < 40 ? 1 : 0);
  return clamp(pitches, 2, PITCHES.length);
}

export function marketPlace(index, keptClear) {
  const { x, z } = cityModels[index];
  const sizes = [...(marketSize(index) > 4 ? [WIDE] : []), NARROW, ONE_ROW, SMALL];
  // As near to the gate as there's room, towards the water.
  return placeFor("market", index, sizes, { x: x + 1.2, z: z + 3 }, keptClear);
}

const middleOf = (place, { col, row }) => [
  place.x - place.halfWide + 0.47 + col * APART + (row ? 0.1 : 0),
  place.z + (place.rows === 1 ? 0.08 : -0.42 + row * 0.8),
];
const storeOf = (place) => [place.x + place.halfWide - 0.24, place.z + 0.05];

// Everybody's way from their door, looked for one after the other.
function waysAt(index, place, pitches) {
  const key = [index, state.turn, pitches.length, place.x, place.z].join();
  let ways = known.get(index);
  if (ways?.key !== key) {
    const land = blockedAround(place, ["market" + index]);
    const mats = pitches.map((pitch) => middleOf(place, pitch));
    const blocked = (x, z) =>
      land(x, z) ||
      mats.some(([matX, matZ]) => x > matX - 0.5 && x < matX + 0.22 && Math.abs(z - matZ) < 0.24);
    const doors = doorsNear(place).filter((door) => door.far > 1.6 && !blocked(door.x, door.z));
    const { x: cityX, z: cityZ } = cityModels[index];
    doors.push({ x: cityX + 0.1, z: cityZ + 1.45 }, { x: cityX - 0.15, z: cityZ + 1.45 });
    ways = { key, blocked, doors, customers: pitches.map(() => undefined), porters: undefined };
    known.set(index, ways);
  }
  const { blocked, doors, customers } = ways;
  for (const [i, pitch] of pitches.entries()) {
    if (customers[i] === undefined && mayLook()) {
      const [matX, matZ] = middleOf(place, pitch);
      customers[i] = null;
      for (let tries = 0; tries < 2 && !customers[i]; tries++) {
        const door = doors[(i * 2 + tries * 3) % doors.length];
        const way = wayBetween([door.x, door.z], [matX + FROM_THE_MAT, matZ + 0.03], blocked);
        customers[i] = way && way.length < 13 ? way : null;
      }
    }
  }
  if (ways.porters === undefined && mayLook()) {
    const { pile, dry } = quayOf(index);
    const store = storeOf(place);
    const near = Math.hypot(pile.x - store[0], pile.z - store[1]) < 11;
    const fromTheBoat = dry && near ? wayBetween([pile.x, pile.z], store, blocked) : null;
    const door = doors.at(-3) ?? doors[0];
    ways.fromTheBoat = !!fromTheBoat;
    ways.porters = fromTheBoat ?? wayBetween([door.x, door.z], store, blocked);
  }
  return ways;
}

const PIECES = 7;
const FULL_TILT = 0.2;
// The pan with the stones hangs low until there's as much copper in the other.
function scales(x, z, turn, share) {
  const y = standingHeight(x, z) - 0.02;
  const rounds = clamp((share - 0.14) / 0.6, 0, 1) * PIECES;
  const after = share > 0.84 || share < 0.14;
  const dropped = after ? 0 : clamp(Math.floor(rounds - WEIGHED_AT + 1), 0, PIECES);
  const since = clamp((rounds - WEIGHED_AT + 1 - dropped) * 2.2, 0, 1);
  const tiltFor = (many) => (1 - (many / PIECES) ** 1.6) * FULL_TILT;
  const swing = Math.sin(since * 9) * (1 - since) * 0.035;
  const emptied = clamp((share - 0.84) / 0.04, 0, 1);
  const tilt = after
    ? share < 0.14
      ? FULL_TILT
      : FULL_TILT * emptied
    : dropped
      ? tiltFor(dropped - 1) + (tiltFor(dropped) - tiltFor(dropped - 1)) * since + swing
      : FULL_TILT;
  putThing("scalesPost", x, y, z, turn);
  putThing("scalesBeam", x, y + 0.52, z, turn, 1, 0, -tilt);
  // `end` is -1 beside the seller, where the copper goes, and 1 for the stones.
  for (const end of [-1, 1]) {
    const reach = 0.195 * Math.cos(tilt);
    const panX = x + Math.cos(turn) * end * reach;
    const panZ = z - Math.sin(turn) * end * reach;
    const panY = y + 0.515 - end * 0.195 * Math.sin(tilt);
    putThing("scalesPan", panX, panY, panZ, turn);
    if (end > 0) {
      putThing("stoneWeight", panX - 0.018, panY - 0.228, panZ, 0);
      putThing("stoneWeight", panX + 0.022, panY - 0.228, panZ + 0.012, 1, 0.8);
    } else {
      for (let i = 0; i < dropped; i++) {
        putThing(
          "copperBit",
          panX + ((i % 3) - 1) * 0.024,
          panY - 0.228 + Math.floor(i / 3) * 0.018,
          panZ + ((i % 2) - 0.5) * 0.03,
          i * 1.3,
        );
      }
    }
  }
  return rounds;
}

function pitchAt(place, pitch, way, number, time) {
  const [x, z] = middleOf(place, pitch);
  const ground = (px, pz) => standingHeight(px, pz) - 0.02;
  const y = ground(x, z);
  const beat = time * BEATS + number;
  const now = way && visitNow(way, time, { pace: PACE, stay: STAY, home: HOME, facing: -Math.PI / 2 + 0.3 });
  const share = now?.doing === "there" ? now.share : 0;
  const here = now?.doing === "there" && share > 0.06;
  const agreed = share > 0.72;
  const sellerX = x - FROM_THE_MAT;
  const sellerTurn = Math.PI / 2 - 0.3;
  const weighs = pitch.goods === "weigh";
  const sellerLook = weighs
    ? manLook(number)
    : pitch.goods === "fish"
      ? workerLook(number)
      : womanLook(number);

  if (weighs) {
    const rounds = scales(x, z, -0.12, here ? share : 0);
    const busy = here && share > 0.14 && share < 0.74;
    const job = busy ? "weighOut" : here && share > 0.84 ? "laugh" : "watch";
    drawAtWork(sellerX, z, sellerTurn + 0.2, job, number, busy ? rounds * Math.PI * 2 : beat, {
      look: sellerLook,
      still: busy,
      eases: true,
    });
    putThing("basketOfFigs", sellerX - 0.02, ground(sellerX, z + 0.24), z + 0.24, 0, 0.7);
  } else {
    putThing(pitch.thing, x, y, z, 0);
    if (pitch.goods === "beer") {
      putThing("sunShade", x - 0.15, y, z + 0.02, 0, [1.02, 0.95, 1]);
      putThing("cupsOnMat", x + 0.03, y, z + 0.2, 0.1, 0.8);
      drawAtWork(sellerX, z + 0.05, sellerTurn, "pourBeer", number, beat, { look: sellerLook, eases: true });
    } else {
      const job = !here ? "sit" : agreed ? "laughSitting" : "haggleSitting";
      drawAtWork(sellerX, z, sellerTurn, job, number, beat, { look: sellerLook, eases: true });
    }
  }
  if (!now) {
    return;
  }
  const buyer = number + 1;
  const look = townLook(buyer);
  if (now.doing === "going" || now.doing === "leaving") {
    const load = now.doing === "going" ? "basket" : pitch.buys;
    drawWalking(now.x, now.z, now.turn, now.walked, buyer, { look, load });
    return;
  }
  if (now.doing !== "there") {
    return; // indoors
  }
  // The grain that pays for it stands beside the buyer, and then beside the seller.
  const given = clamp((share - 0.74) / 0.05, 0, 1);
  const pays = (px, pz, size) =>
    size > 0.02 && putThing("basketOfGrain", px, ground(px, pz), pz, 0, size * 0.85);
  pays(now.x + 0.1, now.z + 0.22, share < 0.03 ? 0 : 1 - given);
  pays(sellerX + 0.05, z + 0.27, given * (1 - clamp((share - 0.96) / 0.04, 0, 1)));
  let job = "haggle";
  let its = beat - number + (HAGGLE_ROUND / 2) * (weighs ? 0 : 1) + number;
  if (share < 0.05) {
    job = "handOver";
  } else if (pitch.goods === "beer" && share > 0.25) {
    job = share < 0.78 ? "drink" : "laughSitting";
  } else if (weighs && share < 0.74) {
    job = "watch";
  } else if (agreed) {
    job = share < 0.8 ? "handOver" : "laugh";
  }
  if (agreed && job === "laugh") {
    its = beat + 1.5;
  }
  drawAtWork(now.x, now.z, now.turn, job, buyer, its, { look, eases: true });
}

const PORTERS = 2;
const PORTER_STAYS = 2.4;
const PORTER_RESTS = 2;
const STACK = 6;
const roundOf = (way) => (way.length / PACE) * 2 + PORTER_STAYS + PORTER_RESTS;

function porters(place, way, number, time) {
  const round = roundOf(way);
  const [storeX, storeZ] = storeOf(place);
  let brought = 0;
  for (let i = 0; i < PORTERS; i++) {
    const own = time + (i / PORTERS) * round;
    const now = visitNow(way, own, { pace: PACE, stay: PORTER_STAYS, home: PORTER_RESTS, facing: 0.6 });
    const look = workerLook(number + i);
    const aside = i ? 0.09 : -0.09;
    const x = now.x + Math.cos(now.turn) * aside;
    const z = now.z - Math.sin(now.turn) * aside;
    if (now.doing === "going" || now.doing === "leaving") {
      drawWalking(x, z, now.turn, now.walked, number + i, {
        look,
        load: now.doing === "going" ? "basket" : undefined,
      });
    } else {
      drawAtWork(x, z, now.turn, "handOver", number + i, time * BEATS, { look, still: true });
    }
    brought += Math.floor((own - way.length / PACE - PORTER_STAYS / 2) / round) + 1;
  }
  // Between one basket and the next, what the sellers have taken away grows small.
  const many = ((brought % STACK) + STACK) % STACK;
  const y = standingHeight(storeX, storeZ) - 0.02;
  for (let i = 0; i <= many; i++) {
    const thing = ["basketOfGrain", "basketOfFigs", "basketOfBread"][i % 3];
    const high = Math.floor(i / 4);
    putThing(
      thing,
      storeX + (i % 2) * 0.17 - 0.02 + high * 0.08,
      y + high * 0.1,
      storeZ - (place.rows === 1 ? 0.1 : 0.34) - (Math.floor(i / 2) % 2) * 0.17 + high * 0.08,
      i,
      0.92,
    );
  }
  return brought;
}

// How many baskets the porters have taken from the boat's pile since the month began.
export function takenFromTheQuay(index, age) {
  const ways = known.get(index);
  return ways?.fromTheBoat ? Math.floor((age * PORTERS) / roundOf(ways.porters)) : 0;
}

export function animateMarket(index, time, number, keptClear) {
  const place = marketPlace(index, keptClear);
  if (!place) {
    return null;
  }
  const pitches = PITCHES.filter(({ col, row }) => col < place.cols && row < (place.rows ?? 2)).slice(
    0,
    marketSize(index),
  );
  if (!peopleShow(place.x, 3)) {
    return place;
  }
  const ways = waysAt(index, place, pitches);
  pitches.forEach((pitch, i) => {
    const way = ways.customers[i];
    const round = way ? (way.length / PACE) * 2 + STAY + HOME : 1;
    // Most of them are already there when the map opens.
    const start = way ? way.length / PACE + STAY * unevenness(number, i) * 0.8 : 0;
    pitchAt(place, pitch, way, number + i * 2, time + (start % round));
  });
  if (ways.porters && !state.hungryYear) {
    porters(place, ways.porters, number + 16, time);
  }
  return place;
}
