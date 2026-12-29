// Life at the water's edge and on the water: washing, fetching water, the shaduf, fishing, children and wading birds.
// In the flood the edge moves up to the end of the fields, and people and boats move with it.
import { godGoesBy } from "./festivals.js";
import { groundHeight } from "../art/ground.js";
import { drawScene } from "../art/small-scenes.js";
import { putThing } from "../art/river-life-models.js";
import { clamp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { BANK_SPOTS } from "../map/river-life-spots.js";
import { barge } from "./boats.js";
import { berth, hullSize } from "./river-traffic.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { shareFishing } from "../rules/feluccas.js";
import { drawRing } from "./fish.js";
import { workAt } from "./river-clock.js";
import { isWall } from "./step-aside.js";
import { state } from "../rules/state.js";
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
  // A rod and a line, as in the tomb of Menna. The float bobs, and now and then something pulls at it.
  const pull = Math.max(0, Math.sin(time * 0.7 + number) - 0.86) * 0.9;
  putThing("fishingRod", x + 0.05, y + 0.2, z - side * 0.12, side > 0 ? Math.PI : 0, 1, pull);
  drawRing(x + 0.05, z - side * 0.83, time * 0.5 + number * 0.37, 0.13);
  for (let i = 0; i < 3; i++) {
    putThing("fish", x + 0.22 + i * 0.07, y + 0.02, z + side * 0.1, 1.2 + i * 0.2);
  }
  leapingFish(x + 0.4, side * (edge - 0.5), number, time);
}

function leapingFish(x, away, number, time) {
  const leap = ((time + number * 1.7) % 7) / 0.7;
  if (leap < 1) {
    const height = Math.sin(leap * Math.PI) * 0.26;
    putThing("fish", x + leap * 0.4, waterTop() + height, riverZ(x) + away, 0, 1.6);
  }
  // Where it came out, and where it fell back in.
  drawRing(x, riverZ(x) + away, leap * 0.7, 0.24, false);
  drawRing(x + 0.4, riverZ(x) + away, (leap - 1) * 0.7, 0.3, false);
}

const ringSpot = ({ x, side }, edge, round) => {
  const childX = x + Math.cos(round) * 0.55;
  return [childX, riverZ(childX) + side * (edge + 0.42 + Math.sin(round) * 0.27)];
};

// Whether nothing stands where the children would run. Looked up once a season.
const open = new Map();
function isOpen(spot, edge) {
  const key = spot.x + spot.side * 1000;
  if (open.get(key)?.turn !== state.turn) {
    const free = Array.from({ length: 12 }, (_, i) => ringSpot(spot, edge, (i / 12) * TAU)).every(
      ([x, z]) => !isWall(x, z),
    );
    open.set(key, { turn: state.turn, free });
  }
  return open.get(key).free;
}

function children(spot, edge, number, time) {
  const { side } = spot;
  if (!isOpen(spot, edge)) {
    washing(spot, edge, number, time);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const round = time * (1.1 + (number % 3) * 0.1) + (i * TAU) / 3.4;
    const [childX, childZ] = ringSpot(spot, edge, round);
    const turn = Math.atan2(-Math.sin(round), Math.cos(round) * side * 0.5);
    drawWalking(childX, childZ, turn, round * 0.5, number + i, { child: true, group: number });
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

// Which of the fishermen are out, always the same ones first.
const fishes = (index) => unevenness(index, 11) < shareFishing();

const ALONG_THE_BANK = [
  [-0.4, 0],
  [0.45, 0.1],
];

export function animateBanks(time, busy) {
  BANK_SPOTS.forEach((spot, index) => {
    if (!peopleShow(spot.x) || spot.chance > busy + 0.1 || bankWorkStandsOn(spot.x, spot.side)) {
      return;
    }
    const { season } = workAt(spot.x);
    const planned = (season === 1 ? SOWING : DAILY)[(index * 3 + season) % DAILY.length];
    const scene = planned === "fish" && !fishes(index) ? "water" : planned;
    const edge = waterEdge(spot.x, season);
    const middle = { x: spot.x, z: riverZ(spot.x) + spot.side * edge, side: spot.side };
    drawScene(
      middle,
      (copy) => SCENES[scene](spot, edge, 900 + index * 4 + copy * 400, time + copy * 5),
      ALONG_THE_BANK,
    );
  });
}

// One steers and the other throws the net.
function twoFishermen({ x, ahead, away, heading, deck, number, beat }) {
  const at = (along) => [x + along * ahead, riverZ(x + along * ahead) + away];
  drawAtWork(...at(0.2), heading, "sit", number, beat, { y: deck + 0.01 });
  drawAtWork(...at(-0.24), heading + Math.PI, "cast", number + 1, beat, { y: deck });
}

const DRIFTS = 0.25;
const NET_REACHES = 0.8;

// Feluccas with the sail rolled up, and the reed boats that go with them. Two people are in each: one steers and the other
// throws the net. When the fields are under water there are many more fish to be had, and more boats go out for them, over
// the drowned fields. All of them stay at home when the fishermen have no feluccas left, or lent them to the pharaoh.
export function animateFishingBoats(time, busy) {
  BANK_SPOTS.forEach((spot, index) => {
    const { season } = workAt(spot.x);
    const out = season === 0 ? spot.chance < busy + 0.15 : index % 3 === 0;
    if (!out || !fishes(index) || !landShows(spot.x) || godGoesBy(spot.x)) {
      return;
    }
    const felucca = unevenness(index, 7) < 0.55;
    const [long, wide] = felucca ? hullSize("felucca", 0.34) : [0.63, 0.17];
    const away = season === 0 ? riverHalfWidth(spot.x) + 0.75 : riverHalfWidth(spot.x) - 0.1;
    const reach = long + DRIFTS + NET_REACHES / 2;
    const mine = berth("fishing " + index, {
      x: spot.x + 0.9,
      side: spot.side,
      half: reach,
      wide: wide + 0.05,
      d: away,
    });
    if (mine === null) {
      return;
    }
    // The net goes out behind them, along the bank, where nobody sails.
    const ahead = index % 2 ? 1 : -1;
    const x = mine + ahead * (NET_REACHES / 2) + Math.sin(time * 0.25 + spot.chance * TAU) * DRIFTS;
    const number = 1100 + index * 3;
    const z = riverZ(x) + spot.side * away;
    const y = waterTop() + 0.03 + Math.sin(time * 1.3 + index) * 0.012;
    const heading = Math.atan2(ahead, ahead * (riverZ(x + 0.5) - riverZ(x - 0.5)));
    drawScene({ x, z, side: spot.side }, () => {
      if (felucca) {
        putThing("feluccaTiedUp", x, y, z, heading, 0.34);
      } else {
        putThing("canoe", x, y - 0.03, z, heading, [1.25, 1.1, 1.05]);
      }
      const deck = y + (felucca ? 0.1 : 0.04);
      if (peopleShow(spot.x)) {
        const beat = time * 3 + number;
        twoFishermen({ x, ahead, away: spot.side * away, heading, deck, number, beat });
        const share = (((beat / 14) % 1) + 1) % 1;
        if (share > 0.12) {
          // The net drifts in towards the boat as they pull.
          const out = long + 0.05 + (1 - clamp((share - 0.3) / 0.7, 0, 1)) * (NET_REACHES - 0.1);
          const netX = x - ahead * out;
          putThing("net", netX, waterTop() + 0.01, riverZ(netX) + spot.side * away, 0, 0.5);
        }
      }
    });
    if (season === 0) {
      leapingFish(x + 0.8, spot.side * (away - 0.2), number, time);
    }
  });
}
