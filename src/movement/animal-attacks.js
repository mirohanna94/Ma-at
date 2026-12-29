// Wild animals that have come after people, for as long as the season lasts: at the fields, round a mine, and round the walls
// of a city. Without soldiers they come close and people run from them. With soldiers a row of spears stands in between, and
// each time the animals come nearer the row steps forward and they give way. They come out of the desert or the river, and go
// back there when it's over.
import { clearBank } from "./bank-work.js";
import { cityModels } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { putWild } from "../art/wild-models.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { CITY_SPOTS, riverZ, SITE_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { DITCH_SPOTS, unevenness } from "../map/land-spots.js";
import { HIPPO_POOL } from "../map/waters.js";
import { beastsNow } from "../rules/animal-attacks.js";
import { state } from "../rules/state.js";
import { putAnimal } from "./herd-steps.js";
import { drawAtWork, drawWalking, landShows, waterTop } from "./river-people.js";
import { glide, stepping } from "./wild-steps.js";

const NUMBERS = 9100; // the first of the numbers that tell these people apart
const COMES = 0.16; // how fast they come and go: about six seconds
const PACKS = {
  crocodile: { kinds: ["crocodile", "crocodile", "crocodile"], size: 1, stride: 0.3, pace: 0.22 },
  hippo: { kinds: ["hippo", "hippo", "hippo"], size: 0.9, stride: 0.3, pace: 0.2 },
  hyena: { kinds: ["hyena", "hyena", "hyena", "hyena"], size: 1.05, stride: 0.2, pace: 0.45 },
  lion: { kinds: ["lion", "lioness", "lioness", "lioness"], size: 1.1, stride: 0.26, pace: 0.42 },
};
const packOf = (kind) => PACKS[kind] ?? PACKS.lion;
const smooth = (share) => share * share * (3 - 2 * share);

// ---- Round a city or a camp ----

// From one side of a city's gate round the back to the other side, where they turn. In the flood the gate is by the water; all the way round a camp in the desert.
function wayRound({ kind, place, city }, wet) {
  if (kind === "walls") {
    const { x, z } = cityModels[city];
    const inland = Math.sign(z - riverZ(x)) || CITY_SPOTS[city].s;
    const [wide, near, far] = [3.3, (wet ? -0.7 : -1.85) * inland, 2.35 * inland];
    const gate = wet ? wide : 1.15;
    return {
      x,
      z,
      out: inland,
      closed: false,
      corners: [
        [x - gate, z + near],
        [x - wide, z + near],
        [x - wide, z + far],
        [x + wide, z + far],
        [x + wide, z + near],
        [x + gate, z + near],
      ],
    };
  }
  const [x, z] = WORK_SPOTS[place];
  const out = Math.sign(z - riverZ(x));
  const corners = Array.from({ length: 13 }, (_, i) => [
    x + Math.cos((i / 12) * TAU) * 3.4,
    z + Math.sin((i / 12) * TAU) * 2.7,
  ]);
  return { x, z, out, closed: true, corners };
}

function along({ corners, closed }, far) {
  const sides = corners.slice(1).map((to, i) => Math.hypot(to[0] - corners[i][0], to[1] - corners[i][1]));
  const length = sides.reduce((sum, side) => sum + side, 0);
  const round = ((far % (closed ? length : length * 2)) + length * 2) % (closed ? length : length * 2);
  const back = round > length;
  let left = back ? length * 2 - round : round;
  let side = 0;
  while (side < sides.length - 1 && left > sides[side]) {
    left -= sides[side++];
  }
  const share = clamp(left / (sides[side] || 1), 0, 1);
  return [
    lerp(corners[side][0], corners[side + 1][0], share),
    lerp(corners[side][1], corners[side + 1][1], share),
  ];
}

// They go in a row, one behind the other, and now and then one stops and looks at the wall.
function circle(attack, pack, here, met, time) {
  const way = wayRound(attack, shown.wet);
  const outward = 1 + met * 0.32;
  const placeAt = (far) => {
    const [x, z] = along(way, far);
    // Rounded off at the corners, by taking the middle of where it has been and where it will be.
    const [nextX, nextZ] = along(way, far + 0.7);
    return [
      way.x + ((x + nextX) / 2 - way.x) * outward,
      way.z +
        ((z + nextZ) / 2 - way.z) * ((z - way.z) * way.out > 0 ? outward : 1) +
        (1 - here) * way.out * 9,
    ];
  };
  pack.kinds.forEach((kind, i) => {
    const far = time * pack.pace - i * 1.25 + 100;
    const [x, z] = placeAt(far);
    const [toX, toZ] = placeAt(far + 0.15);
    putAnimal(kind, {
      x,
      z,
      turn: -Math.atan2(toZ - z, toX - x),
      size: pack.size * smooth(clamp(here * 2.5, 0, 1)) * (i ? 1 : 1.08),
      ...stepping(far, pack.stride),
      neck: -0.12 + Math.sin(time * 0.6 + i * 2) * 0.12,
      jaw: clamp(Math.sin(time * 0.9 + i * 2.4) * 5 - 4, 0, 1) * 0.5,
      swish: Math.sin(time * 1.7 + i) * 0.4,
    });
  });
  if (met > 0.02 && here > 0.3) {
    // The soldiers walk the same way, closer in, and look outward.
    for (let i = 0; i < 6; i++) {
      const far = time * 0.3 + i * (attack.kind === "walls" ? 4 : 3) + 50;
      const [x, z] = along(way, far);
      const [toX, toZ] = along(way, far + 0.12);
      const inward = 0.97;
      drawWalking(
        way.x + (x - way.x) * inward,
        way.z + (z - way.z) * inward,
        Math.atan2(toX - x, toZ - z),
        far,
        NUMBERS + i,
        { load: "spear" },
      );
    }
  } else if (here > 0.5) {
    peopleInside(attack, way, time);
  }
}

// Nobody dares to go out. They stand close together and watch.
function peopleInside(attack, way, time) {
  const many = attack.kind === "walls" ? 0 : 6;
  for (let i = 0; i < many; i++) {
    const angle = (i / many) * TAU;
    const x = way.x + Math.cos(angle) * 1.5;
    const z = way.z + Math.sin(angle) * 1.1;
    const job = ["shadeEyes", "guard", "plead"][i % 3];
    drawAtWork(x, z, Math.atan2(x - way.x, z - way.z), job, NUMBERS + 20 + i, time + i);
  }
}

// ---- In the fields ----

// The piece of field nearest to a farming area that has no city, canal or building on it.
const LONG = 3.4; // half of what they need along the river
const found = {};
export function fieldFor(place) {
  if (!found[place]) {
    const [middle] = WORK_SPOTS[place];
    const built = ({ x, side }) =>
      CITY_SPOTS.some((city) => city.s === side && Math.abs(city.x - x) < LONG + 3.5) ||
      Object.values(SITE_SPOTS).some((site) => site.s === side && Math.abs(site.x - x) < LONG + 1.5) ||
      (side > 0 && Math.abs(HIPPO_POOL.x - x) < LONG + 3);
    const dug = ({ x, side }) =>
      DITCH_SPOTS.some((ditch) => ditch.side === side && Math.abs(ditch.x - x) < LONG + 0.5);
    const spots = Array.from({ length: 160 }, (_, i) => ({
      x: middle + (Math.floor(i / 4) + 1) * 0.4 * (i % 4 < 2 ? 1 : -1),
      side: i % 2 ? 1 : -1,
    }));
    found[place] =
      spots.find((spot) => !built(spot) && !dug(spot)) ?? spots.find((spot) => !built(spot)) ?? spots[0];
  }
  return found[place];
}

const ROUND = 13; // seconds from one rush to the next
const RUSH = 2.2;
// How near they are, from 0 to 1: they creep up, rush, and go back.
function nearness(now) {
  if (now < 5) {
    return smooth(now / 5) * 0.45;
  }
  return now < 5 + RUSH
    ? 0.45 + 0.55 * smooth((now - 5) / RUSH)
    : 1 - smooth((now - 5 - RUSH) / (ROUND - 5 - RUSH));
}

function field(attack, pack, here, met, time) {
  const { x, side } = fieldFor(attack.place);
  const water = attack.kind !== "hyena";
  // Crocodiles and hippos come up from the river, hyenas down from the desert.
  const from = water ? 1 : -1;
  const middle = riverZ(x) + side * 3.1;
  const swims = attack.kind === "crocodile";
  pack.kinds.forEach((kind, i) => {
    const now = (time + i * 2.6) % ROUND;
    const near = nearness(now) * (1 - met * 0.45);
    const before = nearness(Math.max(0, now - 0.1)) * (1 - met * 0.45);
    const lane = (i - (pack.kinds.length - 1) / 2) * 1.5;
    const z = middle - side * from * (1.75 - near * 1.5 + (1 - here) * 3.2);
    const goesBack = now > 5 + RUSH;
    const turned = goesBack
      ? smooth(clamp((now - 5 - RUSH) / 0.9, 0, 1))
      : 1 - smooth(clamp(now / 0.9, 0, 1));
    const ahead = -Math.atan2(side * from, 0.25);
    const size = pack.size * smooth(clamp(here * 2.5, 0, 1));
    const moving = clamp(Math.abs(near - before) * 60, 0, 1);
    const pose = {
      ...stepping(near * 1.5, pack.stride, moving),
      jaw: hopeful(now) * 0.6,
      swish: Math.sin(time * (swims ? 3 : 1.6) + i) * 0.45,
      neck: swims ? 0 : -0.1 - 0.2 * hopeful(now),
    };
    const place = { x: x + lane, z, turn: ahead + turned * Math.PI * (i % 2 ? 1 : -1) };
    if (swims) {
      const top = Math.max(waterTop() - 0.084 * size, groundHeight(place.x, z) + 0.01);
      putWild(kind, place.x, top, z, place.turn, size, { ...pose, legs: 0, lift: 0 });
    } else {
      putAnimal(kind, { ...place, ...pose, size });
    }
    if (here > 0.4) {
      const home = middle + side * from * (water ? 0.35 : 0);
      if (met > 0.5) {
        spears(
          place.x,
          home - side * from * (0.25 + (near > 0.25 ? 0.15 : 0)),
          Math.atan2(0, -side * from),
          i,
          time,
        );
      } else {
        runAway(place.x + 0.35, home, side * from, i, now);
      }
    }
  });
}
const hopeful = (now) => clamp(Math.sin(clamp((now - 4.6) / (RUSH + 1), 0, 1) * Math.PI) * 1.6, 0, 1);

function spears(x, z, turn, i, time) {
  for (let man = 0; man < 2; man++) {
    drawAtWork(x + (man - 0.5) * 0.42, z, turn, "guard", NUMBERS + 40 + i * 2 + man, time + man);
  }
}

// Somebody works, sees it come, runs, looks round from further off, and walks back.
function runAway(x, z, away, i, now) {
  const number = NUMBERS + 60 + i;
  const far = (away * Math.sign(z - riverZ(x)) > 0 ? 1.7 : 0.9) + unevenness(i, 4) * 0.4; // not into the river
  const flight = clamp((now - 5) / 1.7, 0, 1);
  const home = clamp((now - 9.2) / 3.4, 0, 1);
  const goes = away > 0 ? 0 : Math.PI;
  if (now < 5) {
    drawAtWork(x, z, goes + Math.PI, now > 3.6 ? "shadeEyes" : "hoe", number, now);
  } else if (flight < 1) {
    drawWalking(x, z + away * far * flight, goes, far * flight, number, { amount: 1.5 });
  } else if (home === 0) {
    drawAtWork(x, z + away * far, goes + Math.PI, "waveBoth", number, now);
  } else if (home < 1) {
    drawWalking(x, z + away * far * (1 - home), goes + Math.PI, far * home, number);
  } else {
    drawAtWork(x, z, goes + Math.PI, "shadeEyes", number, now);
  }
}

// ---- All of them ----

let shown = null; // the attack that is on the map, which goes on for a while after it's over
export function animateAttacks(time) {
  const now = beastsNow();
  clearBank(null);
  if (state.beasts !== shown?.game) {
    shown = null;
  }
  const wanted = now && (!shown || shown.attack === now);
  const x =
    shown &&
    (shown.attack.kind === "walls"
      ? cityModels[shown.attack.city].x
      : shown.attack.kind === "mine"
        ? WORK_SPOTS[shown.attack.place][0]
        : fieldFor(shown.attack.place).x);
  if (!shown) {
    if (!now) {
      return;
    }
    shown = {
      attack: now,
      game: state.beasts,
      name: "attack" + now.turn + now.kind,
      first: true,
      wet: state.season === 0,
    };
  }
  const { attack, name } = shown;
  const here = glide(name, wanted && !shown.first ? 1 : 0, COMES);
  const met = glide(name + "met", attack.met ? 1 : 0, 0.3);
  if (shown.first) {
    shown.first = false;
    return;
  }
  if (!here && !wanted) {
    shown = null;
    return;
  }
  if (attack.kind !== "walls" && attack.kind !== "mine") {
    clearBank({ ...fieldFor(attack.place), long: LONG + 0.6 });
  }
  if (landShows(x)) {
    const pack = packOf(attack.kind);
    (attack.kind === "walls" || attack.kind === "mine" ? circle : field)(
      attack,
      pack,
      smooth(here),
      met,
      time,
    );
  }
}
