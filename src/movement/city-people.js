// The crowds of the growing cities (src/art/great-city.js). They walk from their doors to the market, the temple and the river
// and home again, along ways that no house stands on (src/map/city-ways.js). They are there as soon as the street is. From
// close by they are drawn like everybody else on the map, and from higher up as small plain figures.
import { InstancedMesh, Object3D } from "three";
import { celebrating } from "../center-stage/on-the-way.js";
import { nightOf, peopleGone } from "../art/city-harm.js";
import { grownCities, STREET_LEVEL } from "../art/great-city.js";
import { farPeople, farWomen } from "../art/people-models.js";
import { world } from "../art/stage.js";
import { TAU } from "../lib/maths.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { groundOf, placeOnWay, wayRound, waysThrough } from "../map/city-ways.js";
import { riverZ } from "../map/geography.js";
import { cityPlans } from "../map/growing-cities.js";
import { unevenness } from "../map/land-spots.js";
import { roundRubble } from "../map/rubble.js";
import { RUN } from "../map/torch-ways.js";
import { state } from "../rules/state.js";
import { view } from "./camera.js";
import { shineAt } from "../art/moving-lights.js";
import { night as bedtime } from "./night-clock.js";
import { childLook, townLook } from "./looks.js";
import { jobPose, walkPose } from "./poses.js";
import { patrolsOn } from "./medjay-patrols.js";
import { drawTownsperson } from "./skeleton.js";

const CHILD = 0.68;
const CHILD_HEAD = 1.32;
const PACE = 0.085;
const STRIDE = 0.093;
const TOO_HIGH_TO_SEE = 95;
const JOINTS_FROM = 24; // from closer than this
const MOST_WITH_JOINTS = 260;
const TO_ONE_SIDE = 0.013; // so that those who meet pass each other
const CORNER = 0.05;
const BEHIND = 0.075;
const NUMBERS = 20000;

// What they do at the other end, for how many seconds, and what they carry there and back.
const GOALS = {
  stroll: { stays: 3, job: "watch" },
  market: {
    stays: 24,
    job: "talk",
    there: ["basket", undefined, undefined],
    back: ["breadBasket", "basket"],
  },
  temple: { stays: 28, job: "pray", there: ["breadBasket", undefined, "basket"], back: [undefined] },
  patrol: { stays: 16 }, // and the rest is in medjay-patrols.js
  river: { stays: 10, job: "watch", there: [undefined, "basket"], back: ["waterYoke", undefined] },
};
const STANDING = ["talk", "watch", "talk"];
const AT_HOME = 9;

const place = new Object3D();
let folk; // for each city, a list of { way, goal, from, until, number, size, look, behind }
let men;
let women;

function gather(plan) {
  const list = [];
  const { ways, isFree, ground } = waysThrough(plan);
  Object.assign(grownCities[plan.index], { isFree, ground });
  ways.forEach((one, i) => {
    const number = NUMBERS + plan.index * 1000 + i;
    const size = CITIZEN_SIZE * (0.94 + unevenness(number, 1) * 0.12);
    const luck = unevenness(number, 5);
    const sleepy = unevenness(number, 11);
    list.push({ ...one, number, luck, sleepy, size, look: townLook(number), behind: 0 });
    // Some of them take a child along.
    if (one.goal !== "stay" && unevenness(number, 8) < 0.2) {
      list.push({
        ...one,
        number,
        luck,
        sleepy,
        size: size * CHILD,
        look: childLook(number),
        child: true,
        behind: BEHIND,
      });
    }
  });
  for (const one of patrolsOn(ways, NUMBERS + plan.index * 1000 + 500000)) {
    list.push({ ...one, size: CITIZEN_SIZE * (one.child ? CHILD : 1.04) });
  }
  return { folk: list, city: grownCities[plan.index] };
}

// The pharaoh has moved something in the gardens (src/map/moved-gardens.js), so whoever came past there goes round it.
function goRound(one) {
  const { city } = one;
  const { plan } = city;
  if (one.moves === plan.moves) {
    return;
  }
  one.moves = plan.moves;
  const ground = groundOf(plan);
  Object.assign(city, { ground, isFree: ground.isFree });
  for (const person of one.folk) {
    person.usual ??= person.way;
    person.way = wayRound(ground, person.usual);
  }
}

function crowdOf({ geometry, material }, most) {
  const crowd = new InstancedMesh(geometry, material, most);
  crowd.count = 0;
  crowd.castShadow = true;
  crowd.frustumCulled = false; // nobody out of sight is put in it
  world.add(crowd);
  return crowd;
}

export function buildCityPeople() {
  folk = cityPlans.map(gather);
  const all = folk.flatMap((one) => one.folk);
  const womenIn = all.filter(({ look }) => look.body === "woman").length;
  men = crowdOf(farPeople, all.length - womenIn);
  women = crowdOf(farWomen, womenIn);
}

// Those who go together set out together again, also when one of them is `last` to get home.
const paceHome = ({ runsHome }) => (runsHome ? RUN : PACE);
const roundOf = (one) =>
  one.way.long / PACE +
  one.way.long / paceHome(one) +
  ((one.last ?? one.behind) / PACE) * 2 +
  GOALS[one.goal].stays +
  AT_HOME;

// Whoever is on their way somewhere turns round where they are, and whoever has arrived sets out for home.
function turnBack(one, time) {
  const walk = one.way.long / PACE;
  const late = one.behind / PACE;
  const now = wrapped(time + one.luck * 977, roundOf(one));
  const homeward = walk + late + GOALS[one.goal].stays + late;
  if (now < homeward) {
    const walked = Math.max(0, Math.min(walk, now - late));
    one.skips = (one.skips ?? 0) + homeward + (one.way.long - walked * PACE) / paceHome(one) - now;
  }
}

// ---- At night ----

const WATCHMEN = 0.035; // of them, with a torch
const TO_BED = 5; // seconds, between the first and the last who go home
const GET_UP = 9;
const HOMEWARDS = 0.8; // how much faster they walk at dusk
const DUSK = 20; // seconds

const watches = (one) => !one.child && one.goal !== "stay" && one.sleepy < WATCHMEN;
function isInBed(one) {
  const { is, bed, up } = bedtime;
  return is && (up < 0 ? bed > one.sleepy * TO_BED : up < one.sleepy * GET_UP);
}

// Everybody turns round for home when it gets dark, and sets out from there in the morning. The watchmen fetch a torch.
function keepHours(one, time) {
  const inBed = isInBed(one);
  if (inBed === !!one.inBed) {
    return;
  }
  one.inBed = inBed;
  if (one.goal === "stay" || one.goal === "patrol") {
    return;
  }
  if (inBed) {
    turnBack(one, time);
  } else if (one.gone) {
    const round = roundOf(one);
    one.skips = (one.skips ?? 0) + round - wrapped(time + one.luck * 977, round);
  }
}

// Those who stand about in the squares run into the nearest house. Says whether they are inside, and moves them on their way.
function hide(one, { plan, size }, isAfraid, seconds, spot, pace) {
  if (!one.refuge) {
    if (!isAfraid) {
      return false;
    }
    const away = ({ x, z }) => Math.hypot(x - spot.x, z - spot.z);
    one.refuge = plan.plots
      .filter(({ from, until }) => from < size && until > size)
      .reduce((best, plot) => (away(plot) < away(best) ? plot : best));
    one.out = 0;
  }
  const { x, z } = one.refuge;
  const far = Math.hypot(x - spot.x, z - spot.z);
  one.out = Math.max(0, Math.min(far, one.out + (isAfraid ? pace : -PACE) * seconds));
  const isInside = one.out === far;
  if (one.out > 0) {
    spot.turn = Math.atan2((x - spot.x) * (isAfraid ? 1 : -1), (z - spot.z) * (isAfraid ? 1 : -1));
    spot.x += ((x - spot.x) * one.out) / far;
    spot.z += ((z - spot.z) * one.out) / far;
    spot.walked = one.out;
    spot.job = undefined;
  } else if (!isAfraid) {
    one.refuge = undefined;
  }
  return isInside;
}

const wrapped = (time, round) => ((time % round) + round) % round;

// Where somebody is now, and what they are doing: { x, z, turn, walked, job, load }.
function whereNow(one, time, facing) {
  const { way, goal, luck, number, behind, skips = 0, role } = one;
  const { long, points } = way;
  if (goal === "stay") {
    const job = STANDING[number % STANDING.length];
    return { x: points[0][0], z: points[0][1], turn: luck * TAU, job };
  }
  const { stays, job, there = [undefined], back = [undefined] } = GOALS[goal];
  const walk = long / PACE;
  const late = behind / PACE;
  const now = wrapped(time + luck * 977 + skips, roundOf(one));
  const goes = now < walk + late;
  const since = goes ? now - late : now - walk - late - stays - late;
  const walked = Math.max(0, Math.min(long, since * (goes ? PACE : paceHome(one))));
  const at = goes ? walked : long - walked;
  const moving = since > 0 && since < (goes ? walk : long / paceHome(one));
  // Halfway between where they come from and where they go, which takes the edge off a corner.
  const [fromX, fromZ] = placeOnWay(way, Math.max(0, at - CORNER));
  const [toX, toZ] = placeOnWay(way, Math.min(long, at + CORNER));
  const [x, z] = placeOnWay(way, at);
  const sign = goes ? 1 : -1;
  const turn = Math.atan2((toX - fromX) * sign, (toZ - fromZ) * sign);
  const aside = (TO_ONE_SIDE + (role?.aside ?? 0)) * Math.min(1, at / CORNER, (long - at) / CORNER);
  const spot = { x: x - Math.cos(turn) * aside, z: z + Math.sin(turn) * aside };
  if (moving) {
    const loads = goes ? there : back;
    const load = role ? role.load?.(goes) : loads[number % loads.length];
    return { ...spot, turn, walked, load, runs: !goes && one.runsHome };
  }
  const arrived = !goes || since >= walk;
  const isThere = arrived && now < walk + late + stays + late;
  return {
    ...spot,
    turn: isThere && goal === "temple" ? facing + Math.PI : turn,
    job: isThere ? (role?.job() ?? job) : "watch",
    atHome: !isThere,
  };
}

let lastTime;
export function animateCityPeople(time) {
  folk.forEach(goRound);
  men.count = women.count = 0;
  if (!state.cities || view.d > TOO_HIGH_TO_SEE) {
    men.visible = women.visible = false;
    return;
  }
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  // From right above the street, those who walk towards you are the nearest, and not those in the middle.
  const reach = view.d < JOINTS_FROM ? Math.min(6, 2.4 + view.d * 0.3) : 0;
  const inSight = 6 + view.d * 1.1;
  let withJoints = 0;
  const seconds = Math.min(0.2, Math.max(0, time - (lastTime ?? time)));
  lastTime = time;
  const show = (one, city, away, isBuilding, night) => {
    const { lived, size: citySize, plan } = city;
    if (lived < one.from || citySize >= one.until || Math.abs(one.way.points[0][0] - view.x) > inSight) {
      return;
    }
    if (night && one.night !== night) {
      one.night = night;
      if (one.goal !== "stay") {
        turnBack(one, time + city.hurry + (one.skips ?? 0));
      }
    }
    keepHours(one, time + (city.hurry ?? 0) + (one.skips ?? 0));
    const spot = whereNow(one, time + (city.hurry ?? 0), plan.facing);
    if (watches(one) && spot.atHome) {
      one.torch = one.inBed;
    }
    // Whoever has lost their house, or is afraid, stays inside the next time they get home.
    // While builders are at work on the temple, nobody goes there to pray.
    const stays =
      one.luck < away ||
      (one.role?.comes && !one.role.comes()) ||
      (one.goal === "temple" && isBuilding) ||
      (one.inBed && !watches(one));
    if (stays !== !!one.gone && (spot.atHome || !one.seen) && one.goal !== "stay") {
      one.gone = stays;
    }
    if (one.goal === "stay") {
      one.gone = hide(one, city, stays, one.seen ? seconds : 99, spot, night ? RUN : PACE * (1 + HOMEWARDS));
    }
    one.seen = true;
    if (one.gone) {
      return;
    }
    const { turn, walked, job, load } = spot;
    const [x, z] = roundRubble(spot.x, spot.z, turn);
    const runs = !!night || spot.runs;
    if (one.torch) {
      const [ahead, high] = [0.17 * one.size, 0.6 * one.size];
      shineAt(x + Math.sin(turn) * ahead, STREET_LEVEL + high, z + Math.cos(turn) * ahead, 7 * one.size);
    }
    place.position.set(x, STREET_LEVEL, z);
    place.rotation.set(0, turn, 0);
    place.scale.setScalar(one.size * (one.child ? 1 : one.look.size));
    place.updateMatrix();
    if (reach && withJoints < MOST_WITH_JOINTS && Math.hypot(x - view.x, z - lookZ) < reach) {
      withJoints++;
      const beat = time + one.number;
      const pose = one.torch
        ? walkPose((walked ?? 0) / (STRIDE * one.size), job ? 0 : 1, "torch", beat)
        : job
          ? jobPose(job, beat * 2)
          : walkPose(
              walked / (STRIDE * one.size * (runs ? 2 : 1)),
              runs ? 1.3 : 1,
              (one.child && !one.role) || night ? undefined : load,
              beat,
              runs,
            );
      drawTownsperson(place.matrix, pose, one.look, one.child ? CHILD_HEAD : 1);
    } else {
      const crowd = one.look.body === "woman" ? women : men;
      crowd.setColorAt(crowd.count, one.look.fromFar);
      crowd.setMatrixAt(crowd.count++, place.matrix);
    }
  };
  for (const { folk: people, city } of folk) {
    const { middle } = city.plan;
    if (celebrating.has(city.plan.index)) {
      continue;
    }
    if (city.size && Math.abs(middle.x - view.x) < inSight + middle.reach) {
      const away = peopleGone(city) * 1.2;
      const isBuilding = city.temple?.built < 1;
      const night = nightOf(city);
      // Time goes faster for people who run.
      const goesHome = bedtime.is && bedtime.up < 0 && bedtime.bed < DUSK;
      city.hurry =
        (city.hurry ?? 0) + (night ? seconds * (RUN / PACE - 1) : goesHome ? seconds * HOMEWARDS : 0);
      people.forEach((one) => show(one, city, away, isBuilding, night));
    }
  }
  for (const crowd of [men, women]) {
    crowd.visible = crowd.count > 0;
    crowd.instanceMatrix.needsUpdate = true;
    if (crowd.instanceColor) {
      crowd.instanceColor.needsUpdate = true;
    }
  }
}
