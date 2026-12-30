// A city being taken, as it's seen from high up. People run for their lives, and smoke goes up from the side the enemy came
// from. Whoever carries the torches is in torch-bearers.js, and the burning itself in src/art/city-harm.js. Outside Abydos
// the enemy put ropes round the great Osiris and pull him over. None of them has ever cut stone, so they hit whatever they
// can reach. raid-clock.js says when.
import { cityModels } from "../art/city-models.js";
import { grownCities } from "../art/great-city.js";
import { osirisFall, pullOsiris } from "../art/osiris-statue.js";
import { putThing } from "../art/river-life-models.js";
import { COUNTRY, drawSmall } from "../art/small-scenes.js";
import { showState } from "../art/show-state.js";
import { clamp, lerp } from "../lib/maths.js";
import { siteSpot } from "../art/spots.js";
import { riverZ } from "../map/geography.js";
import { cityPlans } from "../map/growing-cities.js";
import { OSIRIS_SPOT, unevenness } from "../map/land-spots.js";
import { withinRubble } from "../map/rubble.js";
import { farFromStreams } from "../map/waters.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { cityHarm } from "../rules/city-harm.js";
import { ABYDOS, howOsirisFell, isNearCity } from "../rules/upkeep.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { shakeView } from "./camera.js";
import { costumeOf } from "./enemy-clothes.js";
import { drawAt } from "./land-people.js";
import { LOOKS } from "./looks.js";
import { jobPose, walkPose } from "./poses.js";
import { FIRE, GOD, HOME_AGAIN, OSIRIS, raid, RAID_LASTS, SEEN, WALLS } from "./raid-clock.js";
import { standingHeight, waterTop } from "./river-people.js";
import { runaway } from "./runaways.js";
import { dressedAs, sendAway } from "./skeleton.js";

const NUMBER = 9000;
const RUNNING = 2.9;
const KNEES = 0.11;
const STRIDE = 0.075;
const JOBS = ["chop", "maul", "chop"];

// As small as everybody else in the country. Whoever goes through a ditch or an arm of the river is in it to the knees.
const drawRunner = (x, z, turn, pose, number) =>
  dressedAs(costumeOf(cityHarm(raid.scene).raid?.side), () =>
    drawSmall(() => {
      drawAt(x, z, turn, pose, number, farFromStreams(x, z) > 0 ? 0 : -KNEES, LOOKS.plain);
    }),
  );

const isDry = (x, z) =>
  Math.abs(z - riverZ(x)) > riverHalfWidth(x) + 0.1 && standingHeight(x, z) > waterTop() + 0.05;

// Which end of the city they come from, seen from its middle: 1 or -1. Those who come out of the desert come from behind it, and
// then the people run away from Osiris, or whichever way the bank is dry for longer.
function sideTheyComeFrom({ x, z }, city) {
  const { raid: harm } = cityHarm(city);
  if (harm?.side) {
    return harm.side;
  }
  const dryAhead = (side) => [4, 7, 10, 13].filter((away) => isDry(x - side * away, z + 1.6)).length;
  return city === ABYDOS || dryAhead(1) >= dryAhead(-1) ? 1 : -1;
}

// Somebody who runs through these places and is `gone` far along them. Returns false once they have arrived.
function runs(points, gone, number, load, amount = 1.35) {
  let left = gone;
  for (let i = 1; i < points.length; i++) {
    const [fromX, fromZ] = points[i - 1];
    const [toX, toZ] = points[i];
    const length = Math.hypot(toX - fromX, toZ - fromZ);
    if (left < length) {
      const x = fromX + ((toX - fromX) * left) / length;
      const z = fromZ + ((toZ - fromZ) * left) / length;
      if (isDry(x, z)) {
        const pose = walkPose(gone / (STRIDE * 0.65), amount, load, gone * 6 + number, true);
        pose.bend += 0.12;
        drawRunner(x, z, Math.atan2(toX - fromX, toZ - fromZ), pose, number);
      }
      return true;
    }
    left -= length;
  }
  return false;
}

const NECK = 1.93; // above his feet
const ROPES = [-0.55, 0, 0.55];
const MEN_ON_A_ROPE = 4;
// Three lines of men beside him, on the dry ground along the bank. The ropes hang from his neck to their hands, and he
// comes down on his side towards them. They let go in time.
function pullOsirisDown(age, time, seconds) {
  const { x, z } = OSIRIS_SPOT;
  const [tight, down] = OSIRIS;
  const share = clamp((age - tight) / (down - tight), 0, 1);
  const { seed, worn } = howOsirisFell();
  const { lands, outline } = osirisFall(seed, worn);
  const goes = down - lands;
  const letGo = goes + 0.35;
  // He rocks a little further each time, and then he goes.
  const rock = Math.max(0, Math.sin(share * 19)) * 0.13 * share * clamp((goes - age) * 3, 0, 1);
  const neck = pullOsiris({ rock, since: age - goes, seconds, seed, worn, high: NECK });
  const [neckX, neckY] = [x + neck.x, 0.04 + neck.y];
  const pulled = share * 0.6;
  ROPES.forEach((across, line) => {
    const handX = x - 2.3 - pulled;
    for (let i = 0; i < MEN_ON_A_ROPE; i++) {
      const number = NUMBER + 100 + line * 10 + i;
      const at = [handX - 0.1 - i * 0.2, z + across * (1 + i * 0.12)];
      // They come round the back of the city.
      const arriving = (age - FIRE - unevenness(number, 1) * 0.8) * RUNNING;
      const from = [x + 5.5, z - 3.6];
      if (arriving < 0 || runs([from, [x - 1.5, z - 2.4], at], arriving, number, "axe")) {
        continue;
      }
      if (age < letGo) {
        const pose = walkPose(pulled * 9 + i + Math.sin(time * 5) * 0.3, 0.9, "haul");
        drawRunner(...at, -Math.PI / 2, pose, number);
      } else {
        // They let go, run out from under him to both sides, and then go at the pieces from there.
        const side = (line + i) % 2 ? 1 : -1;
        const place = [
          x + outline.x + ((i * 3 + line) / 11 - 0.5) * outline.long * 1.7,
          z + outline.z + side * (Math.min(outline.wide, 1.05) + 0.12 + line * 0.1),
        ];
        const since = (age - letGo) * RUNNING;
        const leaves = age - RAID_LASTS - 0.5 - unevenness(number, 3) * 1.5;
        if (leaves > 0) {
          runs(
            [place, [x - 1.5, z - 2.4], [x + 5.5, z - 3.6], [x + 22, z - 3.6]],
            leaves * 2.4,
            number,
            "axe",
          );
          continue;
        }
        if (!runs([at, place], Math.max(0, since), number, "axe")) {
          drawRunner(...place, side > 0 ? Math.PI : 0, jobPose(JOBS[i % 2], time * 5 + i * 2), number);
        }
      }
    }
    if (age > tight - 0.4 && age < letGo) {
      const handY = standingHeight(handX, z + across) + 0.36 * COUNTRY;
      const [dx, dy, dz] = [handX - neckX, handY - neckY, across];
      const flat = Math.hypot(dx, dz);
      const middle = [neckX + dx / 2, (neckY + handY) / 2, z + dz / 2];
      const length = Math.hypot(flat, dy);
      putThing("ropeAlong", ...middle, Math.atan2(dx, dz), [0.9, 0.9, length], -Math.atan2(dy, flat));
    }
  });
}

let shownAt = 0;
const since = (moment, age) => shownAt < moment && age >= moment;

// Something heavy coming down throws up dust.
export function drawDust(x, z, age, size, number, put = putThing) {
  const share = age / (0.7 + size * 0.35);
  if (share <= 0 || share >= 1) {
    return;
  }
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.4 + number;
    const far = (0.1 + (1 - (1 - share) ** 2) * 0.5) * size * (0.6 + (i % 3) * 0.3);
    const [puffX, puffZ] = [x + Math.cos(angle) * far, z + Math.sin(angle) * far * 0.8];
    const swell = (1 + share * 2.6) * size * (share > 0.55 ? (1 - share) / 0.45 : 1);
    put("smoke", puffX, standingHeight(puffX, puffZ) + 0.08 + share * 0.3 * size, puffZ, angle, swell);
  }
}

// Where and when something heavy comes down.
function whatFalls(city) {
  const falls = [];
  for (const building of state.built) {
    if (building.torn && isNearCity(building, city)) {
      const [x, z] = siteSpot(building.at);
      falls.push([GOD - 0.05, x, z + 0.6, 2.4], [GOD + 0.2, x + 0.6, z - 0.2, 2.4]);
    }
  }
  if (city === ABYDOS) {
    for (let i = 0; i < 4; i++) {
      falls.push([OSIRIS[1] - 0.05 + i * 0.05, OSIRIS_SPOT.x - 0.4 - i * 0.7, OSIRIS_SPOT.z + 0.3, 2.6]);
    }
  }
  return falls;
}

export function animateRaid(seconds, time) {
  if (raid.scene < 0) {
    return;
  }
  const city = raid.scene;
  if (!shownAt || raid.age < shownAt) {
    shownAt = 0;
    raid.side = sideTheyComeFrom(cityModels[city], city);
  }
  const age = (raid.age += Math.min(seconds, 0.4));
  if (raid.city >= 0) {
    raid.age = Math.min(raid.age, RAID_LASTS + 1);
  } else if (age > HOME_AGAIN) {
    raid.scene = -1;
    shownAt = 0;
    sendAway(null);
    return;
  }
  sendAway(null);
  const falls = whatFalls(city);
  if (raid.city >= 0) {
    happens(city, age, falls);
  }
  if (city === ABYDOS) {
    withinRubble(() => pullOsirisDown(age, time, Math.min(seconds, 0.4)));
  }
  falls.forEach(([moment, x, z, size]) => drawDust(x, z, age - moment, size, moment));
  shownAt = age;
  sendAway(runaway);
}

// A city that is still small stands at the river end of the ground that it could fill one day.
function middleOf(city) {
  const now = cityModels[city];
  if (state.cities[city].at) {
    return now;
  }
  const { size } = grownCities[city];
  const { x, z } = cityPlans[city].middle;
  return { x: lerp(now.x, x, size), z: lerp(now.z, z, size) };
}

// What is said, heard and felt at each moment. `raid.tell` moves the view and puts words on the map.
function happens(city, age, falls) {
  const place = middleOf(city);
  const tell = (moment, what, where = place) => since(moment, age) && raid.tell?.(what, where);
  tell(0.02, "coming");
  tell(FIRE + 0.4, "breaking");
  if (city === ABYDOS) {
    tell(OSIRIS[0] - 1.2, "osiris", OSIRIS_SPOT);
    tell(OSIRIS[1] + 1.6, null);
    tell(OSIRIS[1] + 2.2, "after");
  } else {
    tell(WALLS[1], "after");
  }
  if (since(FIRE, age) || since(GOD, age) || (city === ABYDOS && since(OSIRIS[1], age))) {
    showState();
  }
  if (since(SEEN, age)) {
    sound.sfx("horn");
  }
  if (falls.some(([moment]) => since(moment, age))) {
    sound.sfx("heavy");
    shakeView(0.1);
  }
}
