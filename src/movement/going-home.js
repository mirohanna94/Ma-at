// What everybody on the land does at night. At dusk they put down what they hold, walk to the nearest house and go in. Whoever is
// too far from one sits down by a fire with the others, and so do a few who live nearby and would rather have a beer. In a
// boat they sit down where they are. At dawn they all come back and pick up what they left.
// When that is, is in night-clock.js. The people of the great cities have streets of their own: city-people.js.
import { Matrix4, Quaternion, Vector3 } from "three";
import { cityModels, dockHeight } from "../art/city-models.js";
import { grownCities, insideAHouse, STREET_LEVEL } from "../art/great-city.js";
import { groundHeight } from "../art/ground.js";
import { farmsLived } from "../art/living-land.js";
import { lowerThings, putInPlace } from "../art/river-life-models.js";
import { roadRise } from "../art/road-tops.js";
import { shineAt } from "../art/moving-lights.js";
import { clamp, lerp } from "../lib/maths.js";
import { HOUSE_SIZE } from "../map/city-plan.js";
import { riverZ } from "../map/geography.js";
import { outOnRiver } from "../map/river-shape.js";
import { GROWING_SPOTS } from "../map/growing-town-spots.js";
import { growingTown, livingGrowingTowns } from "../growing-towns/store.js";
import { SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import { isDry } from "../map/waters.js";
import { livingSettlements, settlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";
import { reachOfView, view } from "./camera.js";
import { LEAVES_WITHIN, night, WALKS, wayHome } from "./night-clock.js";
import { bendDown, jobPose, staysOnTheGround, walkPose, watchPose } from "./poses.js";
import { sendHome } from "./skeleton.js";
import { isWall } from "./step-aside.js";

const PACE = 0.9; // in a second, for somebody of size 1
const STRIDE = 0.093;
const OWLS = 0.16; // of those who live nearby would rather sit outside
const SEATS = 6;
const TO_A_FIRE = 3.2; // how far people go to sit with others
const FIRESIDE = ["sit", "drink", "sit", "eat", "sit", "drink"];
const TURNS = 0.35; // of a second's walk, in which they turn round
const SITS = 0.7; // seconds
const CLOSE = 2.2; // for somebody of size 1
const LOOK_AT_ONCE = 5;
const CATCHES = 1.6; // seconds, until a fire burns
const LOOKED_AT = 14; // houses, before somebody gives up

let homes = null;
let homesOf = null; // which game
let fires = [];
const people = new Map();
const loaded = new Set(); // those who carry something that is drawn apart from them
let looking = 0;

const smooth = (share) => share * share * (3 - 2 * share);
const chanceOf = (x, z) => {
  const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

// ---- Where they can go ----

// Every house that has a door to go in by: { x, z } is the middle of it, and `door` the place before it.
function findHomes() {
  const all = [];
  for (const id of livingSettlements()) {
    const { houses } = SETTLEMENT_SPOTS[id];
    houses.slice(0, Math.max(1, Math.round(settlements()[id].size))).forEach(({ x, z }) => {
      all.push({ x, z, door: [x + 0.05, z + 0.42] });
    });
  }
  for (const id of livingGrowingTowns()) {
    GROWING_SPOTS[id].houses.slice(0, Math.max(1, Math.round(growingTown(id).size))).forEach(({ x, z }) => {
      all.push({ x, z, door: [x + 0.05, z + 0.42] });
    });
  }
  for (const { x, z } of farmsLived) {
    all.push({ x, z, door: [x + 0.05, z + 0.42] });
  }
  grownCities.forEach(({ plan, size, goal }, index) => {
    if (goal) {
      for (const { x, z, turn, from, until } of plan.plots) {
        if (from + 0.012 < size && until > size) {
          const out = 0.3 * HOUSE_SIZE;
          all.push({ x, z, door: [x + Math.sin(turn) * out, z + Math.cos(turn) * out] });
        }
      }
    } else if (!state.cities[index].dead && cityModels[index].x !== undefined) {
      const { x, z } = cityModels[index];
      all.push({ x, z: z + 0.5, door: [x, z + 1.25] });
    }
  });
  return all;
}

const isWet = (x, z) => outOnRiver(x, z) > -0.05 || !isDry(x, z, 0.05);
const isBlocked = (x, z) => isWet(x, z) || insideAHouse(x, z) || isWall(x, z);

// Whether somebody can walk there in a straight line. They often work close to something big, so only what is further off
// than `close` can be in the way, and the doorstep may be tight as well.
function isOpen(x, z, [toX, toZ], close) {
  const long = Math.hypot(toX - x, toZ - z);
  for (let gone = 0.15; gone < long - 0.2; gone += 0.15) {
    const [atX, atZ] = [lerp(x, toX, gone / long), lerp(z, toZ, gone / long)];
    if (isWet(atX, atZ) || (gone > close && isBlocked(atX, atZ))) {
      return false;
    }
  }
  return true;
}

function houseNear(x, z, reach, close) {
  const side = Math.sign(z - riverZ(x));
  const near = [];
  for (const home of homes) {
    const far = Math.hypot(home.door[0] - x, home.door[1] - z);
    if (far < reach && Math.sign(home.z - riverZ(home.x)) === side) {
      near.push({ home, far });
    }
  }
  near.sort((one, other) => one.far - other.far);
  return near.slice(0, LOOKED_AT).find(({ home }) => isOpen(x, z, home.door, close))?.home;
}

const seatAt = ({ x, z, size }, number) => {
  const angle = number * 2.4 + x;
  return [x + Math.sin(angle) * 0.62 * size, z + Math.cos(angle) * 0.62 * size];
};

// A place at a fire that somebody has lit already, or at a new one.
function seatNear(x, z, size, luck) {
  const reach = Math.min(TO_A_FIRE, WALKS * PACE * size);
  for (const fire of fires) {
    if (fire.taken < SEATS && Math.hypot(fire.x - x, fire.z - z) < reach) {
      const seat = seatAt(fire, fire.taken);
      if (isOpen(x, z, seat, CLOSE * size)) {
        fire.taken++;
        return { fire, seat };
      }
    }
  }
  for (let i = 0; i < 30; i++) {
    const angle = luck * 6 + i * 2.4;
    const far = (1.1 + i * 0.13) * size;
    const fire = { x: x + Math.sin(angle) * far, z: z + Math.cos(angle) * far, size, taken: 1, lit: 0 };
    const seats = [0, 1, 2, 3].map((number) => seatAt(fire, number));
    if (seats.every(([atX, atZ]) => !isBlocked(atX, atZ)) && isOpen(x, z, seats[0], CLOSE * size)) {
      fires.push(fire);
      return { fire, seat: seats[0] };
    }
  }
  return null;
}

function planFor(x, y, z, size) {
  const luck = chanceOf(x, z);
  const plan = { luck, long: 0, points: [[x, z]] };
  const land = heightOf(x, z);
  // On the water, on a roof or down a shaft they stay where they are.
  if (outOnRiver(x, z) > -0.02 || Math.abs(y - land) > 0.5 * size) {
    return { ...plan, stays: true };
  }
  const reach = WALKS * PACE * size;
  const home = houseNear(x, z, reach * 0.94, CLOSE * size);
  const outside = !home || chanceOf(z, x) < OWLS;
  const place = outside ? seatNear(x, z, size, luck) : null;
  if (place) {
    plan.points.push(place.seat);
    plan.fire = place.fire;
    plan.job = FIRESIDE[Math.floor(chanceOf(x + 3, z) * FIRESIDE.length)];
  } else if (home) {
    plan.points.push(home.door, [home.x, home.z]);
  } else {
    return { ...plan, stays: true };
  }
  for (let i = 1; i < plan.points.length; i++) {
    const [[fromX, fromZ], [toX, toZ]] = [plan.points[i - 1], plan.points[i]];
    plan.long += Math.hypot(toX - fromX, toZ - fromZ);
  }
  return plan;
}

function heightOf(x, z) {
  const inCity = grownCities.some(({ plan, size, goal }) => goal && plan.coveredFrom(x, z) < size);
  const ground = inCity
    ? Math.max(STREET_LEVEL, groundHeight(x, z))
    : Math.max(groundHeight(x, z) + 0.03, dockHeight(x, z));
  return ground + roadRise(x, z, groundHeight);
}

// ---- What is seen of it ----

const place = new Matrix4();
const at = new Vector3();
const turned = new Quaternion();
const scale = new Vector3();
const facing = new Vector3();
const UPRIGHT = new Vector3(0, 1, 0);
const answer = { person: place, pose: null };
const between = (from, to, share) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * share;

function onTheWay({ points }, gone) {
  let left = gone;
  for (let i = 1; i < points.length; i++) {
    const [[fromX, fromZ], [toX, toZ]] = [points[i - 1], points[i]];
    const long = Math.hypot(toX - fromX, toZ - fromZ);
    if (left <= long || i === points.length - 1) {
      const share = Math.min(1, left / Math.max(long, 1e-6));
      const turn = Math.atan2(toX - fromX, toZ - fromZ);
      return { x: lerp(fromX, toX, share), z: lerp(fromZ, toZ, share), turn };
    }
    left -= long;
  }
  return null;
}

// What they left stays where they worked: the things from their hands, and the stone they sat at.
function drawWhatIsLeft(person, pose, drawHeld, isInHands) {
  for (const thing of pose.things.slice(0, pose.held)) {
    if (!isInHands || staysOnTheGround(thing)) {
      drawHeld(person, thing);
    }
  }
}

function atNight(person, pose, drawHeld) {
  const { elements } = person;
  if (elements[5] < 0.8 * Math.hypot(elements[4], elements[5], elements[6])) {
    return null; // swims or lies down
  }
  at.setFromMatrixPosition(person);
  const { x, y, z } = at;
  const key = `${x.toFixed(3)},${z.toFixed(3)}`;
  scale.setFromMatrixScale(person);
  const size = scale.x;
  let plan = people.get(key);
  if (!plan) {
    // Finding a way takes a moment, so at dusk only a few look for theirs in each picture. The others stand there till then.
    if (night.bed < LEAVES_WITHIN && looking++ >= LOOK_AT_ONCE) {
      return null;
    }
    plan = planFor(x, y, z, size);
    if (night.bed < LEAVES_WITHIN) {
      plan.luck = Math.max(plan.luck, night.bed / LEAVES_WITHIN);
    }
    people.set(key, plan);
  }
  const pace = PACE * size;
  const { back, bent, straight, walked, isThere, since } = wayHome(plan.long / pace, plan.luck);
  if (bent === 0) {
    return null;
  }
  const { hasLoad } = Object.assign(plan, {
    hasLoad: pose.apart || pose.things.slice(0, pose.held).some((thing) => !staysOnTheGround(thing)),
    x,
    y,
    z,
    size,
    bent,
  });
  if (pose.apart) {
    loaded.add(plan);
  }
  facing.setFromMatrixColumn(person, 2);
  const ownTurn = Math.atan2(facing.x, facing.z);
  const beat = night.slept * 3 + plan.luck * 40;

  // First they put down what they hold, and get up.
  if (straight < 1) {
    if (hasLoad) {
      bendDown(pose, bent);
      if (straight > 0) {
        drawWhatIsLeft(person, pose, drawHeld, false);
        answer.pose = bendDown(jobPose("watch", beat), 1 - straight);
      } else {
        answer.pose = pose;
      }
    } else {
      drawWhatIsLeft(person, pose, drawHeld, true);
      answer.pose = watchPose(pose, "watch", beat, smooth((bent + straight) / 2));
    }
    answer.person = person;
    return answer;
  }
  if (hasLoad) {
    bendDown(pose, 1);
  }
  drawWhatIsLeft(person, pose, drawHeld, false);
  if (plan.stays) {
    answer.person = person;
    answer.pose = watchPose(jobPose("watch", beat), "sit", beat, smooth(clamp(since / SITS, 0, 1)));
    return answer;
  }
  const gone = Math.min(plan.long, walked * pace);
  if (plan.fire) {
    plan.fire.lit = Math.max(plan.fire.lit, isThere ? clamp(since / CATCHES, 0, 1) : 0);
  } else if (gone > plan.long - 0.12 * size) {
    return false; // inside
  }
  const { x: nowX, z: nowZ, turn: ahead } = onTheWay(plan, gone);
  const wayTurn = back ? ahead + Math.PI : ahead;
  let turn = between(ownTurn, wayTurn, smooth(clamp(walked / TURNS, 0, 1)));
  if (isThere) {
    const { fire } = plan;
    const sits = smooth(clamp(since / SITS, 0, 1));
    turn = between(ahead, Math.atan2(fire.x - nowX, fire.z - nowZ), sits);
    answer.pose = watchPose(jobPose("watch", beat), plan.job, beat, sits);
  } else {
    const phase = (gone / (STRIDE * size)) * (back ? -1 : 1);
    const walks = clamp(Math.min(walked, plan.long / pace - walked) / 0.25, 0, 1);
    answer.pose = walkPose(phase, plan.fire ? walks : clamp(walked / 0.25, 0, 1), undefined, beat);
  }
  turned.setFromAxisAngle(UPRIGHT, turn);
  const height = lerp(y, heightOf(nowX, nowZ), clamp((gone / size) * 2, 0, 1));
  answer.person = place.compose(at.set(nowX, height, nowZ), turned, scale);
  return answer;
}

/** How far something has been put down that is drawn apart from whoever carries it: 0 is not at all, and 1 is on the ground. */
function putDownAt(name, { x, y, z, size: scene }, size) {
  if (name === "campFire") {
    const big = scene * (size.length ? size[0] : size);
    shineAt(x, y + 0.13 * big, z, 2.3 * big);
    return null;
  }
  for (const one of loaded) {
    if (Math.hypot(one.x - x, one.z - z) < 0.45 * one.size) {
      const high = y - one.y;
      return high > 0.1 * one.size && high < 0.95 * one.size
        ? { down: smooth(one.bent), ground: one.y + 0.02 }
        : null;
    }
  }
  return null;
}

function drawFires() {
  const reach = reachOfView() + 2;
  for (const fire of fires) {
    const { x, z, size } = fire;
    // They put it out as they get up.
    const lit = fire.lit * clamp(1 - (night.up - 1.5) / 2, 0, 1);
    if (lit > 0 && Math.abs(x - view.x) < reach) {
      const big = 1.5 * size * smooth(lit);
      const y = heightOf(x, z) - 0.02;
      const flicker = 0.85 + Math.sin(night.slept * 9 + x * 5) * 0.15;
      putInPlace("campFire", x, y, z, x, [big, big * flicker, big]);
    }
  }
}

/** Before anybody is drawn. */
export function startNight() {
  if (!night.is || !state.cities || homesOf !== state) {
    homes = null;
    fires = [];
    people.clear();
    loaded.clear();
    sendHome(null);
    lowerThings(null);
    homesOf = state;
    if (!night.is || !state.cities) {
      return;
    }
  }
  homes ??= findHomes();
  lowerThings(putDownAt);
  looking = 0;
  sendHome(atNight);
  drawFires();
}
