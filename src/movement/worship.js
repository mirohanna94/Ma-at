// People who go to pray. Families walk from their own doors to the golden god of their city, to the gate if it has none, or
// to a temple that the pharaoh built. They bring bread, kneel, and walk home. More of them come on a feast, and when
// something is wrong. When the river stays low, they go down to the water and ask it to rise.
import { cityModels } from "../art/city-models.js";
import { grownCities } from "../art/great-city.js";
import { putThing } from "../art/river-life-models.js";
import { drawSmall } from "../art/small-scenes.js";
import { siteSpot } from "../art/spots.js";
import { faith, kindness, templePriest } from "../gods/faith.js";
import { march, marching } from "../invasion/enemies.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { quayEdge } from "../map/river-shape.js";
import { prayingSpot } from "../map/praying-spots.js";
import { isCircled } from "../rules/animal-attacks.js";
import { refusesToWork } from "../rules/cities.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { bankWorkKey, bankWorkStandsOn } from "./bank-work.js";
import { speaksFrom } from "./jobs/job-tools.js";
import { LOOKS, manLook, townLook, womanLook } from "./looks.js";
import { workAt } from "./river-clock.js";
import { roadZ } from "./road.js";
import { drawAtWork, drawWalking, landShows, peopleShow, standingHeight, waterTop } from "./river-people.js";
import { blockedAround, doorsNear, visitNow, wayBetween } from "./town-ways.js";

const KEEPS_ASIDE = 0.17; // how far from the middle of the path people walk
const NUMBERS = 9000; // tells these people apart from everybody else
const PACE = 0.21;
const STAY = 26; // seconds
const AT_HOME = 9;
const MOST_FAMILIES = 7;
const FEAST_MONTH = 2;
const SOWING = 1;
const CONTENT = 64;

// The places where a family can kneel, the best first: beside each other, and then behind each other.
const KNEELING = [0.55, 1.1, 1.65].flatMap((back) =>
  [0, -0.48, 0.48, 0.96, -0.96].map((across) => [across, back]),
);
// Where there's no god outside, they kneel on both sides of the gate and leave the way through it free.
const BESIDE_THE_GATE = [0.35, 0.85].flatMap((back) =>
  [-0.75, 0.75, -1.25, 1.25, -1.75, 1.75].map((across) => [across, back]),
);

const known = new Map();
let knownFor = "";

function familiesAt(city, index, { season, month }) {
  if (isCircled(index) || city.dead || city.held || city.stage === 2 || refusesToWork(city)) {
    return 0;
  }
  let families = 2 + Math.floor(landMemory().cities[index].size / 14);
  families += month === FEAST_MONTH && season !== SOWING && city.folk >= CONTENT ? 3 : 0;
  const danger = marching() && march().city === index;
  families += state.hungryYear || state.sick || danger ? 2 : 0;
  // Nobody likes to go to a priest who takes more than he gives.
  if (state.faith) {
    families += faith().cities[index].follow < 35 ? -2 : 0;
    families += kindness(templePriest(index)) < -0.4 ? -1 : 0;
  }
  return Math.max(1, Math.min(MOST_FAMILIES, families));
}

// Where nobody lives, people come along the road from the villages.
function fromFarAway({ x, z }) {
  const side = z > riverZ(x) ? 1 : -1;
  return [5.2, -5.2, 5.8, -5.8, 6.4, -6.4].map((along) => ({ x: x + along, z: roadZ(x + along, side) }));
}

// Everybody's way from their door to where they kneel. Worked out once, until something new stands in the way.
function waysTo(name, front, most) {
  const toTheGod = front.turn;
  // The table lies across the way to the god.
  const [tableWide, tableDeep] = Math.abs(Math.sin(toTheGod)) > 0.5 ? [0.28, 0.6] : [0.6, 0.28];
  const key = [name, state.turn, bankWorkKey()].join();
  if (!known.has(key)) {
    const blockedLand = blockedAround(front);
    const blocked = (x, z) =>
      blockedLand(x, z) ||
      (front.altar && Math.abs(x - front.x) < tableWide && Math.abs(z - front.z) < tableDeep);
    const doors = doorsNear(front).filter(({ x, z }) => !blocked(x, z));
    if (!doors.length) {
      doors.push(...fromFarAway(front));
    }
    const ways = [];
    const free = (front.altar ? KNEELING : BESIDE_THE_GATE)
      .map(([across, back]) => [
        front.x - Math.cos(toTheGod) * across - Math.sin(toTheGod) * back,
        front.z + Math.sin(toTheGod) * across - Math.cos(toTheGod) * back,
      ])
      .filter(([x, z]) => !blocked(x, z) && !blocked(x + 0.2, z) && !blocked(x - 0.2, z));
    for (const [i, place] of free.entries()) {
      // From one side of the city and then from the other. Whoever has no way through stays at home.
      for (let tries = 0; tries < 3 && doors.length; tries++) {
        const [door] = doors.splice((i * 3 + tries) % Math.min(doors.length, 6), 1);
        const way = wayBetween([door.x, door.z], place, blocked);
        if (way && way.length < 12) {
          way.facing = front.altar
            ? toTheGod
            : Math.atan2((front.x - place[0]) * 0.5, front.z - 0.6 - place[1]);
          ways.push(way);
          break;
        }
      }
      if (ways.length === most) {
        break;
      }
    }
    known.set(key, ways);
  }
  return known.get(key);
}

function member(way, time, number, { behind = 0, beside = 0, child, look, gift, group = number }) {
  const now = visitNow(way, time, { pace: PACE, stay: STAY, home: AT_HOME, facing: way.facing, behind });
  const more = { child, look };
  // They walk one behind the other and kneel next to each other.
  // On the way they keep to one side of the path, so that they pass the families who come the other way.
  const walks = now.doing === "going" || now.doing === "leaving";
  const onTheWay = walks ? Math.min(1, Math.max(0, Math.min(now.walked, way.length - now.walked)) / 0.5) : 0;
  const aside =
    (now.doing === "there" ? -beside : beside) * (1 - onTheWay) + (KEEPS_ASIDE + beside * 0.25) * onTheWay;
  const x = now.x + Math.cos(now.turn) * aside;
  const z = now.z - Math.sin(now.turn) * aside;
  if (walks) {
    const load = now.doing === "going" && gift ? "breadBasket" : undefined;
    drawWalking(x, z, now.turn, now.walked, number, { ...more, load, group });
  } else if (now.doing === "there") {
    const job = gift ? "prayWithGift" : "pray";
    drawAtWork(x, z, now.turn, job, number, now.share * Math.PI * 2, { ...more, still: true });
  } else {
    drawAtWork(x, z, now.turn, now.doing === "home" && !child ? "talk" : "watch", number, time * 3, more);
  }
}

function family(way, time, number) {
  const mother = unevenness(number, 2) > 0.35;
  const others = Math.floor(unevenness(number, 4) * 3);
  member(way, time, number, { look: mother ? womanLook(number) : manLook(number), gift: true });
  if (others > 0) {
    member(way, time, number + 1, { behind: 0.36, beside: 0.2, child: true, group: number });
  }
  if (others > 1) {
    member(way, time, number + 2, {
      behind: 0.7,
      group: number,
      beside: -0.24,
      look: mother ? manLook(number + 2) : townLook(number + 2),
    });
  }
}

// The table in front of the god, the smoke that goes up to him, and the priest who takes what people bring.
function altar({ x, z, turn }, number, time, families) {
  // How far to the side of the table, and how far towards the god.
  const from = (across, ahead) => [
    x - Math.cos(turn) * across + Math.sin(turn) * ahead,
    z + Math.sin(turn) * across + Math.cos(turn) * ahead,
  ];
  const y = standingHeight(x, z) - 0.02;
  putThing("offeringTable", x, y, z, turn - Math.PI);
  putThing("offerings", x, y + 0.24, z, turn - Math.PI, 0.75 + families * 0.07);
  const [standX, standZ] = from(-0.34, 0);
  putThing("incenseStand", standX, y, standZ);
  for (let i = 0; i < 3; i++) {
    const rise = (time * 0.16 + i / 3) % 1;
    const size = (0.08 + rise * 0.22) * (rise > 0.6 ? (1 - rise) / 0.4 : 1);
    putThing(
      "smoke",
      standX + Math.sin(time * 0.6 + i * 2) * 0.05 * rise,
      y + 0.3 + rise * 0.75,
      standZ,
      i,
      Math.max(0.01, size),
    );
  }
  const [priestX, priestZ] = from(0.42, 0.04);
  const looks = turn - Math.PI - 0.35;
  if (peopleShow(x, 3)) {
    putThing("priestRobe", priestX, y + 0.02, priestZ, looks, 0.95);
    drawAtWork(priestX, priestZ, looks, "bless", number, time * 2, { look: LOOKS.priest, still: true });
  }
}

function prayersAt(name, front, families, number, time) {
  if (!landShows(front.x)) {
    return;
  }
  const ways = peopleShow(front.x, 7) ? waysTo(name, front, families) : [];
  // As small as everybody else in the country, whose fields they walk through.
  drawSmall(() => {
    if (front.altar) {
      altar(front, number, time, families);
    }
    ways.forEach((way, i) => {
      const round = (way.length / PACE) * 2 + STAY + AT_HOME;
      // The first of them is already on their knees when the map opens.
      family(way, time + ((0.4 + i * 0.618) % 1) * round, number + 3 + i * 3);
    });
  });
  if (ways.length) {
    const [x, z] = ways[0].points.at(-1);
    speaksFrom("temple", x, z);
  }
}

// In front of the golden god, or as near to the temple as the gate lets them come.
function frontOf(index) {
  const { x, z, st0 } = cityModels[index];
  return st0.visible
    ? { ...prayingSpot(index, state.cities[index].at), altar: true }
    : { x, z: z + 1.25, turn: Math.PI, altar: false };
}

// Everybody who can walk comes down to the river when it doesn't rise.
function askTheRiver(index, number, time) {
  const { x, z } = cityModels[index];
  const side = z > riverZ(x) ? 1 : -1;
  if (!peopleShow(x, 4)) {
    return;
  }
  for (let i = 0; i < 8; i++) {
    const px = x + (i < 4 ? -1 : 1) * (0.95 + (i % 4) * 0.42) + (unevenness(number, i) - 0.5) * 0.12;
    const away = quayEdge(px, side) + 0.3 + (i % 3) * 0.16;
    const pz = riverZ(px) + side * away;
    if (bankWorkStandsOn(px, side) || standingHeight(px, pz) < waterTop() + 0.03) {
      continue;
    }
    const child = i % 4 === 2;
    const beat = time * 1.5 + i * 1.7;
    drawAtWork(px, pz, side > 0 ? Math.PI : 0, i % 4 === 3 ? "headDown" : "adore", number + i, beat, {
      child,
      look: townLook(number + i),
      still: true,
    });
  }
}

export function animateWorship(time) {
  const standing = state.turn + "." + state.built.length;
  if (knownFor !== standing) {
    knownFor = standing;
    known.clear();
  }
  state.cities.forEach((city, index) => {
    const { x } = cityModels[index];
    if (x === undefined || !landShows(x)) {
      return;
    }
    const now = workAt(x);
    const families = familiesAt(city, index, now);
    if (!families) {
      return;
    }
    const number = NUMBERS + index * 40;
    const front = frontOf(index);
    if (grownCities[index].goal) {
      return; // the people of a growing city pray before its temple, in city-people.js
    }
    prayersAt("city" + index + (front.altar ? "god" : "gate"), front, families, number, time);
    if (now.season === 0 && state.flood === "low") {
      drawSmall(() => askTheRiver(index, number + 30, time));
    }
  });
  state.built.forEach((building, i) => {
    if (building.type !== "temple") {
      return;
    }
    const [x, z] = siteSpot(building.at);
    prayersAt(
      "temple" + i,
      { x, z: z + (building.great ? 2.75 : 1.55), turn: Math.PI, altar: true },
      4,
      NUMBERS + 400 + i * 40,
      time + 17,
    );
  });
}
