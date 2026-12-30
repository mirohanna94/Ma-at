// The market outside a city. Sellers sit behind their mats, as in the tombs of the Old Kingdom, and people come from their
// houses with grain to pay for what they need. They argue about the price, agree, laugh, and carry it home. Somebody weighs
// copper against stones. Porters bring baskets up from the boat (goods-boat.js), or from the villages.
import { cityModels } from "../art/city-models.js";
import { cityCovers } from "../art/great-city.js";
import { putThing } from "../art/river-life-models.js";
import { COUNTRY, drawScene } from "../art/small-scenes.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { manLook, townLook, womanLook, workerLook } from "../movement/looks.js";
import { HAGGLE_ROUND, PICKED_UP_AT, PUT_DOWN_AT, WEIGHED_AT } from "../movement/poses.js";
import { drawAtWork, drawWalking, peopleShow, standingHeight } from "../movement/river-people.js";
import { blockedAround, takenNear, visitNow, wayBetween } from "../movement/town-ways.js";
import { REACH, turnsSlowly } from "./goods-boat.js";
import { mayLook, middleOf, placeFor } from "./places.js";

const PACE = 0.42;
const STAY = 40; // seconds
const HOME = 4;
const APART = 0.98;
const FROM_THE_MAT = 0.35;
const BEATS = 3; // in a second
// Shares of the time that a buyer stays.
const LIFTS = 0.04;
const PAYS = 0.735;
const TO_THE_BASKET = 0.38; // which way it stands from the buyer

const PITCHES = [
  { goods: "weigh", col: 0, row: 0, buys: "goldBag" },
  { goods: "bread", col: 1, row: 1, buys: "breadBasket", thing: "breadOnMat", shows: "haggleWithBread" },
  { goods: "beer", col: 1, row: 0, buys: "carriedJar", thing: "jarsInStand" },
  { goods: "fish", col: 0, row: 1, buys: "fishBasket", thing: "fishOnMat", shows: "haggleWithFish" },
  { goods: "cloth", col: 2, row: 0, buys: "clothBasket", thing: "clothOnMat", shows: "haggleWithCloth" },
  { goods: "greens", col: 2, row: 1, buys: "fruitBasket", thing: "greensOnMat", shows: "haggleWithGreens" },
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
  const sizes = [...(marketSize(index) > 4 ? [WIDE] : []), NARROW, ONE_ROW, SMALL];
  return placeFor("market", index, sizes, { x: 1.2, z: 1 }, keptClear);
}

const matOf = (place, { col, row }) => [
  place.x - place.halfWide + 0.47 + col * APART + (row ? 0.1 : 0),
  place.z + (place.rows === 1 ? 0.08 : -0.42 + row * 0.8),
];
const storeOf = (place) => [place.x + place.halfWide - 0.24, place.z + 0.05];

// They come out from between the houses, and go back in there with what they bought.
const COME_FROM = 6.5;
function waysIn(index, place) {
  const { x, z } = middleOf(index);
  const straight = Math.atan2(x - place.x, z - place.z);
  return Array.from({ length: 8 }, (_, i) => {
    const turn = straight + (i - 3.5) * 0.14;
    const far = COME_FROM + unevenness(i, index) * 2;
    return { x: place.x + Math.sin(turn) * far, z: place.z + Math.cos(turn) * far };
  });
}

// Everybody's way from their door, looked for one after the other.
function waysAt(index, place, pitches) {
  const key = [index, state.turn, pitches.length, place.x, place.z, takenNear(place)].join();
  let ways = known.get(index);
  if (ways?.key !== key) {
    const around = blockedAround(place, ["market" + index]);
    // Among the houses people find their own way, and nobody sees them there.
    const land = (x, z) => {
      const spot = [place.x + (x - place.x) * COUNTRY, place.z + (z - place.z) * COUNTRY];
      return !cityCovers(...spot) && around(...spot);
    };
    const mats = pitches.map((pitch) => matOf(place, pitch));
    const blocked = (x, z) =>
      land(x, z) ||
      mats.some(([matX, matZ]) => x > matX - 0.5 && x < matX + 0.22 && Math.abs(z - matZ) < 0.24);
    const doors = waysIn(index, place).filter((door) => !blocked(door.x, door.z));
    ways = { key, place, blocked, doors, customers: pitches.map(() => undefined), porters: undefined };
    known.set(index, ways);
  }
  const { blocked, doors, customers } = ways;
  for (const [i, pitch] of pitches.entries()) {
    if (customers[i] === undefined && mayLook()) {
      const [matX, matZ] = matOf(place, pitch);
      customers[i] = null;
      for (let tries = 0; tries < 2 && doors.length && !customers[i]; tries++) {
        const door = doors[(i * 2 + tries * 3) % doors.length];
        const way = wayBetween([door.x, door.z], [matX + FROM_THE_MAT, matZ + 0.03], blocked);
        customers[i] = way && way.length < 13 ? way : null;
      }
    }
  }
  if (ways.porters === undefined && mayLook()) {
    const store = storeOf(place);
    // How far behind that the first row of goods lies.
    ways.store = { x: store[0], z: store[1], first: place.rows === 1 ? -0.27 : -0.51 };
    const door = doors.at(-3) ?? doors[0];
    ways.porters = door ? wayBetween([door.x, door.z], store, blocked) : null; // nobody lives near a market in a very small town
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
  const [x, z] = matOf(place, pitch);
  const ground = (px, pz) => standingHeight(px, pz) - 0.02;
  const y = ground(x, z);
  const beat = time * BEATS + number * 17.3; // no two pitches in step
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
    const job = busy ? "weighOut" : here && share > 0.84 ? "laugh" : "foldedArms";
    drawAtWork(sellerX, z, sellerTurn + 0.2, job, number, busy ? rounds * Math.PI * 2 : beat, {
      look: sellerLook,
      still: busy,
      eases: true,
    });
    putThing("fruitBasket", sellerX - 0.02, ground(sellerX, z + 0.24), z + 0.24, 0, 0.7);
  } else {
    putThing(pitch.thing, x, y, z, 0);
    if (pitch.goods === "beer") {
      putThing("sunShade", x - 0.15, y, z + 0.02, 0, [1.02, 0.95, 1]);
      putThing("cupsOnMat", x + 0.03, y, z + 0.2, 0.1, 0.8);
      drawAtWork(sellerX, z + 0.05, sellerTurn, "pourBeer", number, beat, { look: sellerLook, eases: true });
    } else {
      let job = pitch.goods === "fish" ? "fanFlies" : "waitForBuyers";
      if (here) {
        job = agreed ? "laughSitting" : pitch.shows;
      }
      drawAtWork(sellerX, z, sellerTurn, job, number, beat, { look: sellerLook, eases: true });
    }
  }
  if (!now) {
    return;
  }
  const buyer = number + 1;
  const look = townLook(buyer);
  if (now.doing === "going" || now.doing === "leaving") {
    const load = now.doing === "going" ? "grainBasket" : pitch.buys;
    drawWalking(now.x, now.z, now.turn, now.walked, buyer, { look, load, group: buyer });
    return;
  }
  if (now.doing !== "there") {
    return; // indoors
  }
  // The grain that pays for it: put down beside the buyer, handed over, and then it stands beside the seller.
  const pays = (px, pz, size) => size > 0.02 && putThing("grainBasket", px, ground(px, pz), pz, 0, size);
  const beside = [now.x + Math.sin(TO_THE_BASKET) * REACH, now.z + Math.cos(TO_THE_BASKET) * REACH];
  const lifted = PAYS + LIFTS * PICKED_UP_AT;
  if (share > LIFTS * PUT_DOWN_AT && share < lifted) {
    pays(...beside, 1);
  } else if (share > PAYS + LIFTS) {
    const sold = clamp((share - 0.95) / 0.05, 0, 1);
    pays(sellerX + 0.05, z + 0.27, Math.min(clamp((share - PAYS - LIFTS) / 0.02, 0, 1), 1 - sold));
  }
  // What was bought stands ready until the buyer has it in hand.
  const ready = clamp((share - PAYS - LIFTS) / 0.02, 0, 1);
  if (ready > 0.02 && share < 1 - LIFTS + LIFTS * PICKED_UP_AT) {
    const [px, pz] = [now.x + Math.sin(now.turn) * REACH, now.z + Math.cos(now.turn) * REACH];
    putThing(pitch.buys, px, ground(px, pz), pz, now.turn, ready);
  }
  const lifts = (what, load, from, turn) =>
    drawAtWork(
      now.x,
      now.z,
      turnsSlowly(buyer, turn, time),
      `${what}:${load}`,
      buyer,
      clamp((share - from) / LIFTS, 0, 1),
      {
        look,
        still: true,
      },
    );
  if (share < LIFTS) {
    lifts("putDown", "grainBasket", 0, TO_THE_BASKET);
    return;
  }
  if (share > PAYS && share < PAYS + LIFTS) {
    lifts("pickUp", "grainBasket", PAYS, TO_THE_BASKET);
    return;
  }
  if (share > 1 - LIFTS) {
    lifts("pickUp", pitch.buys, 1 - LIFTS, now.turn);
    return;
  }
  let job = "haggle";
  let its = beat + (weighs ? 0 : HAGGLE_ROUND / 2); // they take turns to speak
  if (pitch.goods === "beer" && share > 0.25) {
    job = share < 0.78 ? "drink" : "laughSitting";
  } else if (weighs && share < 0.74) {
    job = number % 3 ? "watch" : "foldedArms";
  } else if (agreed) {
    job = share < PAYS + LIFTS + 0.04 ? "handOver" : "laugh";
  }
  if (agreed && job === "laugh") {
    its = beat * 1.13 + 1.5;
  }
  drawAtWork(now.x, now.z, turnsSlowly(buyer, now.turn, time), job, buyer, its, { look, eases: true });
}

// The porters' way to the market, and where they put things down there. Null while nobody has looked for it.
export function marketWay(index) {
  const ways = known.get(index);
  return ways?.porters ? { way: ways.porters, store: ways.store, place: ways.place } : null;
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
  const shows = peopleShow(place.x, 3);
  // Whoever looks at the boat sees the porters come and go.
  const ways = shows || peopleShow(cityModels[index].x, 3) ? waysAt(index, place, pitches) : null;
  if (!shows) {
    return place;
  }
  const drawPitch = (pitch, i) => {
    const way = ways.customers[i];
    const round = way ? (way.length / PACE) * 2 + STAY + HOME : 1;
    // Most of them are already there when the map opens.
    const start = way ? way.length / PACE + STAY * unevenness(number, i) * 0.8 : 0;
    pitchAt(place, pitch, way, number + i * 2, time + (start % round));
  };
  drawScene(place, () => pitches.forEach(drawPitch));
  return place;
}
