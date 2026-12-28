// Life at the water's edge and on the water: washing, fetching water, the shaduf, fishing, children and wading birds.
// In the flood the edge moves up to the end of the fields, and people and boats move with it.
import { groundHeight } from "../art/ground.js";
import { putThing } from "../art/river-life-models.js";
import { clamp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { BANK_SPOTS } from "../map/river-life-spots.js";
import { barge } from "./boats.js";
import { besideBarge } from "./ferries.js";
import { bargeZ } from "./noticing.js";
import { papyrusStandsOn } from "./papyrus-makers.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, drawWalking, landShows, peopleShow, waterTop } from "./river-people.js";

const DAILY = ["wash", "water", "fish", "children", "birds", "wash", "water"];
const SOWING = ["shaduf", "water", "wash", "shaduf", "birds", "children", "shaduf"];

// How far the water reaches from the middle of the river.
const waterEdge = (x, season) => (season === 0 ? fieldEdge(x) + 0.4 : riverHalfWidth(x) + 0.28);

function washing({ x, side }, edge, number, time) {
  const z = (offset, away) => riverZ(x + offset) + side * (edge + away);
  const toWater = side > 0 ? Math.PI : 0;
  drawAtWork(x - 0.2, z(-0.2, 0.06), toWater, "wash", number, time * 3);
  drawAtWork(x + 0.18, z(0.18, 0.08), toWater + 0.4, "wash", number + 1, time * 3 + 2);
  const top = groundHeight(x + 0.5, z(0.5, 0.5));
  putThing("linenPile", x - 0.42, top + 0.02, z(-0.42, 0.14), 0);
  putThing("linenDrying", x + 0.1, top + 0.02, z(0.1, 0.62), Math.sin(time * 0.9 + x) * 0.05);
}

function fetchingWater({ x, side }, edge, number, time) {
  const bank = [x, riverZ(x) + side * (edge + 0.02)];
  const road = [x + 0.7, riverZ(x + 0.7) + side * (fieldEdge(x) + 1.5)];
  drawCarrier(bank, road, number, time, "waterYoke", { speed: 0.42 });
  drawCarrier([bank[0] + 0.25, bank[1]], [road[0] - 1.3, road[1]], number + 1, time, "waterYoke", {
    speed: 0.45,
  });
}

function shaduf({ x, side }, edge, number, time) {
  const down = (1 + Math.sin((time * 3 + number) * 0.5)) / 2;
  const z = (away) => riverZ(x) + side * (edge + away);
  const y = groundHeight(x, z(0.3)) + 0.03;
  const toWater = side > 0 ? Math.PI : 0;
  putThing("shadufPost", x, y, z(0.34));
  putThing("shadufPole", x, y + 0.63, z(0.34), toWater, 1, (down - 0.45) * 0.75);
  const reach = 0.8;
  putThing("shadufBucket", x, y + 0.13 - (down - 0.45) * 0.55, z(0.34 - reach * 0.93));
  drawAtWork(x + 0.13, z(-0.16), toWater, "shaduf", number, time * 3 + number, { y: y - 0.03 });
  // The water runs away behind, where somebody keeps the little ditch open.
  drawAtWork(x - 0.35, z(0.85), side > 0 ? 0 : Math.PI, "hoe", number + 1, time * 3 + 1);
}

function fishingFromBank({ x, side }, edge, number, time) {
  const z = riverZ(x) + side * (edge + 0.05);
  const y = groundHeight(x, z) + 0.03;
  drawAtWork(x, z, side > 0 ? Math.PI : 0, "sit", number, time * 2);
  for (let i = 0; i < 3; i++) {
    putThing("fish", x + 0.22 + i * 0.07, y + 0.02, z + side * 0.1, 1.2 + i * 0.2);
  }
  leapingFish(x + 0.4, side * (edge - 0.5), number, time);
}

function leapingFish(x, away, number, time) {
  const leap = ((time + number * 1.7) % 7) / 0.7;
  if (leap < 1) {
    const height = Math.sin(leap * Math.PI) * 0.26;
    putThing("fish", x + leap * 0.4, waterTop() + height, riverZ(x) + away, 0, 1.15);
  }
}

function children({ x, side }, edge, number, time) {
  for (let i = 0; i < 3; i++) {
    const round = time * (1.1 + (number % 3) * 0.1) + (i * TAU) / 3.4;
    const childX = x + Math.cos(round) * 0.55;
    const childZ = riverZ(childX) + side * (edge + 0.42 + Math.sin(round) * 0.27);
    const turn = Math.atan2(-Math.sin(round), Math.cos(round) * side * 0.5);
    drawWalking(childX, childZ, turn, round * 0.5, number + i, { child: true });
  }
}

// Sacred ibises pick about in the mud, and all take off together when the barge comes close.
function birds({ x, side, chance }, edge, number, time) {
  const middle = riverZ(x) + side * (edge + 0.05);
  const scared = barge.moving && Math.abs(barge.st.x - x) < 5;
  const round = (time + chance * 60) % 46;
  const flight = scared ? 5 : round < 10 ? round : 0;
  const height = Math.sin(clamp(flight / 10, 0, 1) * Math.PI);
  for (let i = 0; i < 6; i++) {
    const spreadX = (unevenness(i, number) - 0.5) * 1.3;
    const spreadZ = (unevenness(number, i) - 0.4) * 0.36;
    if (height > 0.02) {
      const angle = time * 0.9 + i * 0.35 + chance * 6;
      const reach = height * 2;
      const wings = 0.35 + (1 + Math.sin(time * 15 + i * 2)) * 0.75;
      putThing(
        "ibisFlying",
        x + spreadX + Math.cos(angle) * reach,
        0.1 + height * (1.3 + i * 0.08),
        middle + side * spreadZ + Math.sin(angle) * reach * 0.7,
        -angle - Math.PI / 2,
        [1.15, wings, 1.15],
      );
    } else {
      const birdX = x + spreadX + Math.sin(time * 0.2 + i) * 0.08;
      const birdZ = middle + side * spreadZ;
      const pecking = Math.max(0, Math.sin(time * 2.2 + i * 1.9)) * 0.35;
      const y = Math.max(groundHeight(birdX, birdZ), waterTop() - 0.03);
      putThing("ibis", birdX, y, birdZ, i * 1.3 + Math.sin(time * 0.15 + i), [1.1, 1.1 - pecking, 1.1]);
    }
  }
}

const SCENES = { wash: washing, water: fetchingWater, shaduf, fish: fishingFromBank, children, birds };

export function animateBanks(time, busy) {
  BANK_SPOTS.forEach((spot, index) => {
    if (!peopleShow(spot.x) || spot.chance > busy + 0.1 || papyrusStandsOn(spot.x, spot.side)) {
      return;
    }
    const { season } = workAt(spot.x);
    const scene = (season === 1 ? SOWING : DAILY)[(index * 3 + season) % DAILY.length];
    SCENES[scene](spot, waterEdge(spot.x, season), 900 + index * 4, time);
  });
}

// Reed boats with two people in them: one paddles and the other throws the net. When the fields are under water there
// are many more fish to be had, and more boats go out for them, over the drowned fields.
export function animateFishingBoats(time, busy) {
  BANK_SPOTS.forEach((spot, index) => {
    const { season } = workAt(spot.x);
    const out = season === 0 ? spot.chance < busy + 0.15 : index % 3 === 0;
    if (!out || !landShows(spot.x)) {
      return;
    }
    const drift = Math.sin(time * 0.09 + spot.chance * TAU);
    const x = spot.x + 0.9 + drift * 1.1;
    const away = season === 0 ? riverHalfWidth(x) + 0.75 : riverHalfWidth(x) - 0.12;
    const number = 1100 + index * 3;
    let z = riverZ(x) + spot.side * away;
    if (Math.sign(z - bargeZ(barge)) === spot.side || Math.abs(x - barge.st.x) > 3.5) {
      z = besideBarge(x, z);
    }
    if (season !== 0 && Math.abs(z - riverZ(x)) > away + 0.05) {
      return;
    }
    const ahead = Math.cos(time * 0.09 + spot.chance * TAU) > 0 ? 1 : -1;
    const y = waterTop() + 0.03 + Math.sin(time * 1.3 + index) * 0.012;
    const heading = Math.atan2(ahead, ahead * (riverZ(x + 0.5) - riverZ(x - 0.5)));
    putThing("canoe", x, y - 0.03, z, heading, [1.25, 1.1, 1.05]);
    if (peopleShow(spot.x)) {
      const beat = time * 3 + number;
      const toMiddle = spot.side > 0 ? Math.PI : 0;
      drawAtWork(x - 0.26 * ahead, z, heading, "sit", number, beat, { y: y + 0.05 });
      drawAtWork(x + 0.18 * ahead, z, toMiddle, "cast", number + 1, beat, { y: y + 0.04 });
      const share = (((beat / 14) % 1) + 1) % 1;
      if (share > 0.12) {
        // The net drifts in towards the boat as they pull.
        const reach = 0.3 + (1 - clamp((share - 0.3) / 0.7, 0, 1)) * 0.55;
        putThing("net", x + 0.18 * ahead, waterTop() + 0.01, z - spot.side * reach, Math.PI / 2, 0.8);
      }
    }
    if (season === 0) {
      leapingFish(x + 0.8, spot.side * (away - 0.2), number, time);
    }
  });
}
