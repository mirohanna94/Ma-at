// The crowds of the growing cities (src/art/great-city.js). They walk from their doors to the market, the temple and the river
// and home again, along ways that no house stands on (src/map/city-ways.js). They are there as soon as the street is. From
// close by they are drawn like everybody else on the map, and from higher up as small plain figures.
import { InstancedMesh, Object3D } from "three";
import { peopleGone } from "../art/city-harm.js";
import { grownCities, STREET_LEVEL } from "../art/great-city.js";
import { farPeople, farWomen } from "../art/people-models.js";
import { world } from "../art/stage.js";
import { TAU } from "../lib/maths.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { placeOnWay, waysThrough } from "../map/city-ways.js";
import { riverZ } from "../map/geography.js";
import { cityPlans } from "../map/growing-cities.js";
import { unevenness } from "../map/land-spots.js";
import { state } from "../rules/state.js";
import { view } from "./camera.js";
import { childLook, townLook } from "./looks.js";
import { jobPose, walkPose } from "./poses.js";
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
  const { ways, isFree } = waysThrough(plan);
  grownCities[plan.index].isFree = isFree;
  ways.forEach((one, i) => {
    const number = NUMBERS + plan.index * 1000 + i;
    const size = CITIZEN_SIZE * (0.94 + unevenness(number, 1) * 0.12);
    const luck = unevenness(number, 5);
    list.push({ ...one, number, luck, size, look: townLook(number), behind: 0 });
    // Some of them take a child along.
    if (one.goal !== "stay" && unevenness(number, 8) < 0.2) {
      list.push({
        ...one,
        number,
        luck,
        size: size * CHILD,
        look: childLook(number),
        child: true,
        behind: BEHIND,
      });
    }
  });
  return { folk: list, city: grownCities[plan.index] };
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

const wrapped = (time, round) => ((time % round) + round) % round;

// Where somebody is now, and what they are doing: { x, z, turn, walked, job, load }.
function whereNow({ way, goal, luck, number, behind }, time, facing) {
  const { long, points } = way;
  if (goal === "stay") {
    const job = STANDING[number % STANDING.length];
    return { x: points[0][0], z: points[0][1], turn: luck * TAU, job };
  }
  const { stays, job, there = [undefined], back = [undefined] } = GOALS[goal];
  const walk = long / PACE;
  const late = behind / PACE;
  const now = wrapped(time + luck * 977, (walk + late) * 2 + stays + AT_HOME);
  const goes = now < walk + late;
  const since = goes ? now - late : now - walk - late - stays - late;
  const walked = Math.max(0, Math.min(long, since * PACE));
  const at = goes ? walked : long - walked;
  const moving = since > 0 && since < walk;
  // Halfway between where they come from and where they go, which takes the edge off a corner.
  const [fromX, fromZ] = placeOnWay(way, Math.max(0, at - CORNER));
  const [toX, toZ] = placeOnWay(way, Math.min(long, at + CORNER));
  const [x, z] = placeOnWay(way, at);
  const sign = goes ? 1 : -1;
  const turn = Math.atan2((toX - fromX) * sign, (toZ - fromZ) * sign);
  const aside = TO_ONE_SIDE * Math.min(1, at / CORNER, (long - at) / CORNER);
  const spot = { x: x - Math.cos(turn) * aside, z: z + Math.sin(turn) * aside };
  if (moving) {
    const loads = goes ? there : back;
    return { ...spot, turn, walked, load: loads[number % loads.length] };
  }
  const arrived = !goes || since >= walk;
  const isThere = arrived && now < walk + late + stays + late;
  return {
    ...spot,
    turn: isThere && goal === "temple" ? facing + Math.PI : turn,
    job: isThere ? job : "watch",
    atHome: !isThere,
  };
}

export function animateCityPeople(time) {
  men.count = women.count = 0;
  if (!state.cities || view.d > TOO_HIGH_TO_SEE) {
    men.visible = women.visible = false;
    return;
  }
  const lookZ = riverZ(view.x) * 0.6 + view.z;
  const reach = view.d < JOINTS_FROM ? Math.min(6, view.d * 0.42) : 0;
  const inSight = 6 + view.d * 1.1;
  let withJoints = 0;
  const show = (one, { lived, size: citySize, plan }, away, isBuilding) => {
    if (lived < one.from || citySize >= one.until || Math.abs(one.way.points[0][0] - view.x) > inSight) {
      return;
    }
    const { x, z, turn, walked, job, load, atHome } = whereNow(one, time, plan.facing);
    // Whoever has lost their house, or is afraid, stays inside the next time they get home.
    // While builders are at work on the temple, nobody goes there to pray.
    const stays = one.luck < away || (one.goal === "temple" && isBuilding);
    if (stays !== !!one.gone && (atHome || one.goal === "stay" || !one.seen)) {
      one.gone = stays;
    }
    one.seen = true;
    if (one.gone) {
      return;
    }
    place.position.set(x, STREET_LEVEL, z);
    place.rotation.set(0, turn, 0);
    place.scale.setScalar(one.size * (one.child ? 1 : one.look.size));
    place.updateMatrix();
    if (reach && withJoints < MOST_WITH_JOINTS && Math.hypot(x - view.x, z - lookZ) < reach) {
      withJoints++;
      const beat = time + one.number;
      const pose = job
        ? jobPose(job, beat * 2)
        : walkPose(walked / (STRIDE * one.size), 1, one.child ? undefined : load, beat);
      drawTownsperson(place.matrix, pose, one.look, one.child ? CHILD_HEAD : 1);
    } else {
      const crowd = one.look.body === "woman" ? women : men;
      crowd.setColorAt(crowd.count, one.look.fromFar);
      crowd.setMatrixAt(crowd.count++, place.matrix);
    }
  };
  for (const { folk: people, city } of folk) {
    const { middle } = city.plan;
    if (city.size && Math.abs(middle.x - view.x) < inSight + middle.reach) {
      const away = peopleGone(city) * 1.2;
      const isBuilding = city.temple?.built < 1;
      people.forEach((one) => show(one, city, away, isBuilding));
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
