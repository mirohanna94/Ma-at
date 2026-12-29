// A city being taken. The enemy comes along the bank from outside, in their own clothes and behind their own pole. The
// people of the city see them, and run the other way. The guard comes out to stop them, and is beaten: battle/ has the
// fight. Then the enemy burns the houses and breaks the walls from the gate backwards. Outside Abydos they put ropes round
// the great Osiris and pull him over. None of them has ever cut stone, so they hit whatever they can reach.
// raid-clock.js says when.
import { cityModels } from "../art/city-models.js";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { leanOsiris } from "../art/osiris-statue.js";
import { putThing } from "../art/river-life-models.js";
import { showState } from "../art/show-state.js";
import { clamp } from "../lib/maths.js";
import { siteSpot } from "../art/spots.js";
import { CITY_SPOTS, riverZ, SITE_SPOTS } from "../map/geography.js";
import { OSIRIS_SPOT, unevenness } from "../map/land-spots.js";
import { farFromStreams } from "../map/waters.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { ABYDOS } from "../rules/upkeep.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { drawBattle, drawDust, floorOf } from "./battle/battle.js";
import { IMPACT, planBattle } from "./battle/battle-plan.js";
import { heightsOf, placesToFight } from "./battle/rooftops.js";
import { runaway } from "./battle/runaways.js";
import { shakeView } from "./camera.js";
import { drawAt } from "./land-people.js";
import { jobPose, walkPose } from "./poses.js";
import { FIRE, GOD, HOME_AGAIN, OSIRIS, OVER, raid, RAID_LASTS, SEEN, WALLS } from "./raid-clock.js";
import { standingHeight, waterTop } from "./river-people.js";
import { dressedAs, sendAway } from "./skeleton.js";

const NUMBER = 9000;
const RUNNING = 2.9;
const FLEEING = 2.1;
const KNEES = 0.11;
const STRIDE = 0.075;
const JOBS = ["chop", "maul", "chop", "drill"];
const CARRIED = { chop: "axe", maul: "maul", drill: "spear" };
const LOADS = ["basket", "stick", "carriedJar", undefined, "sheaf"];

// Whoever goes through a ditch or an arm of the river is in it to the knees.
const drawRunner = (x, z, ...how) => drawAt(x, z, ...how, farFromStreams(x, z) > 0 ? 0 : -KNEES);

const isDry = (x, z) =>
  Math.abs(z - riverZ(x)) > riverHalfWidth(x) + 0.1 && standingHeight(x, z) > waterTop() + 0.05;

// Which side they come from: 1 or -1, whichever has more dry ground to run over and less of what the pharaoh has built.
// Osiris stands on one side of Abydos, and Karnak on one side of Thebes, and the red rocks on
// one side of Elephantine, so they come from the other.
const FROM = { abd: 1, wst: -1, ele: -1 };
function sideTheyComeFrom({ x, z }, city) {
  const known = FROM[CITY_SPOTS[city].id];
  if (known && !state.cities[city].at) {
    return known;
  }
  const buildings = [...state.built, state.site].filter((building) => SITE_SPOTS[building?.at]);
  const inTheWay = (side) =>
    buildings.filter(({ at }) => {
      const [siteX, siteZ] = siteSpot(at);
      const away = (siteX - x) * side;
      return away > 1 && away < 11 && Math.abs(siteZ - z - 1.5) < 3;
    }).length;
  const room = (side) =>
    [3, 4, 5, 6, 7, 8, 9, 10].filter((away) => isDry(x + side * away, z + HALF_DEPTH + 0.9)).length -
    inTheWay(side) * 3;
  return room(-1) > room(1) ? -1 : 1;
}

// Where they stand to break things: along the front, at both ends, and round the golden god if there is one.
function posts({ x, z }, hasGod) {
  const places = [];
  for (let i = 0; i < 9; i++) {
    const across = (i / 8 - 0.5) * 2 * (HALF_WIDTH - 0.15);
    if (Math.abs(across) > 0.3 && !(hasGod && across > 0.6)) {
      places.push({ x: x + across, z: z + HALF_DEPTH + 0.36 + (i % 2) * 0.12, facing: Math.PI });
    }
  }
  for (const end of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      places.push({ x: x + end * (HALF_WIDTH + 0.4), z: z - 0.75 + i * 0.5, facing: (-end * Math.PI) / 2 });
    }
  }
  if (hasGod) {
    for (let i = 0; i < 6; i++) {
      const angle = -1.1 + i * 0.52;
      const [out, on] = [Math.sin(angle) * 0.72, Math.cos(angle) * 0.72];
      places.push({
        x: x + 1.25 + out,
        z: z + HALF_DEPTH + 0.62 + on,
        facing: angle + Math.PI,
        god: true,
      });
    }
  }
  return places;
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
        const pose = walkPose(gone / STRIDE, amount, load, gone * 6 + number);
        pose.bend += 0.16;
        drawRunner(x, z, Math.atan2(toX - fromX, toZ - fromZ), pose, number);
      }
      return true;
    }
    left -= length;
  }
  return false;
}

// Where the two sides meet, beside the gate.
const LINE = HALF_WIDTH + 1.15;
const frontZ = (z) => z + HALF_DEPTH + 0.95;

let battle = null;
function battleNow(model, side, city) {
  const foe = state.invasion?.foe;
  const name = [city, side, foe, raid.seed, model.x, model.z].join();
  if (battle?.name !== name) {
    const hasGod = !!state.cities[city].statue;
    const roofAt = heightsOf(model.fall?.from ?? model.walls.geometry.attributes.position.array);
    // The same city gives other places each time.
    const places = placesToFight(roofAt, 8, (i) => unevenness(raid.seed + i, 5.7)).map(
      ({ x, z, levels }) => ({
        u: side * x - LINE,
        v: z - frontZ(0),
        levels: side > 0 ? levels : [...levels].reverse(),
      }),
    );
    // Nobody falls onto the golden god.
    const blocked = ({ u }) => hasGod && Math.abs(side * (u + LINE) - 1.25) < 0.55;
    battle = {
      name,
      roofAt: (x, z) => roofAt(x - model.x, z - model.z),
      ...planBattle({ seed: raid.seed, foe, posts: posts(model, hasGod), places, blocked }),
    };
  }
  return battle;
}

// What one of them does when there's nobody left to fight: breaks things, and then goes off with what he can carry.
// `since` is when he was done with fighting, and `from` is where he stood.
function breakThings(model, side, floor, age, time) {
  const { x, z } = model;
  return ({ post, number: i, weapon }, from, since) => {
    const number = NUMBER + i;
    const uneven = unevenness(i, 4.3);
    const job = weapon === "axe" || weapon === "sword" ? "chop" : post.god ? JOBS[i % 2] : JOBS[i % 4];
    const nearCorner = [x + side * (HALF_WIDTH + 0.95), frontZ(z)];
    const round =
      Math.sign(post.x - x) !== side && Math.abs(post.x - x) > HALF_WIDTH
        ? [nearCorner, [x - side * (HALF_WIDTH + 0.95), frontZ(z)]]
        : [nearCorner];
    const held = weapon === "torch" || weapon === "warPole" ? weapon : CARRIED[job];
    if (runs([floor.at(from), ...round, [post.x, post.z]], (age - since) * RUNNING, number, held)) {
      return;
    }
    const done = Math.max(since + 3, (post.god ? GOD : WALLS[1]) + 0.4) + uneven * 1.6;
    if (age < done) {
      const pose = jobPose(job, time * (4.4 + uneven) + i * 1.9);
      drawRunner(post.x, post.z, post.facing + (unevenness(i, 8) - 0.5) * 0.6, pose, number);
    } else if (age < done + 1.4) {
      drawRunner(post.x, post.z, post.facing + (age - done) * 2, jobPose("protest", time * 1.6 + i), number);
    } else {
      const away = [16, 9, 4].map((far) => [
        x + side * (LINE + far),
        bank(floor, far) + frontZ(z) + uneven - 0.5,
      ]);
      const path = [[post.x, post.z], ...[...round].reverse(), ...away.reverse()];
      runs(path, (age - done - 1.4) * 2.2, number, i % 3 ? LOADS[i % LOADS.length] : held, 1.1);
    }
  };
}

// The river bends, and they keep to its bank: how far the bank has moved at this distance from the line.
const bank = (floor, u) => riverZ(floor.x + floor.side * u) - riverZ(floor.x);

// They come out of the gate with their children and whatever they were carrying, and run away from the enemy along the
// river. runaways.js does the same for everybody who was outside already.
const PEOPLE = 22;
function people({ x, z }, side, age) {
  for (let i = 0; i < PEOPLE; i++) {
    const uneven = unevenness(i, 6.1);
    const starts = SEEN + 0.35 + i * 0.17;
    if (age < starts) {
      continue;
    }
    const child = i % 4 === 3;
    const front = frontZ(z) + (uneven - 0.4) * 0.7;
    const along = [2.6, 7, 12, 19].map((far) => {
      const atX = x - side * far;
      return [atX, front + riverZ(atX) - riverZ(x)];
    });
    const gone = (age - starts) * FLEEING * (0.92 + uneven * 0.25);
    const load = i % 5 === 0 || child ? undefined : LOADS[i % LOADS.length];
    runs([[x, z + HALF_DEPTH], ...along], gone, NUMBER + 60 + i, load);
  }
}

const BURNING = [
  [-1.15, 1.2],
  [1.75, 0.5],
  [-2.05, -0.4],
  [0.7, 1.45],
  [-0.5, 1.4],
  [2.1, -0.75],
  [0.1, 1.9],
];
function flames({ x, z }, age, time) {
  BURNING.forEach(([across, on], i) => {
    const grown = clamp((age - FIRE - i * 0.7) / 1.6, 0, 1);
    const dies = clamp((RAID_LASTS + 8 - age) / 3, 0, 1);
    if (grown * dies > 0) {
      const flicker = 1 + Math.sin(time * 11 + i * 2) * 0.16 + Math.sin(time * 17 + i) * 0.1;
      const [fireX, fireZ] = [x + across, z + on];
      const size = grown * dies * (0.95 + (i % 3) * 0.25);
      putThing("fire", fireX, standingHeight(fireX, fireZ), fireZ, i, [size, size * flicker, size]);
    }
  });
}

const NECK = 2.35;
const ROPES = [-0.55, 0, 0.55];
const MEN_ON_A_ROPE = 4;
// Three lines of men beside him, on the dry ground along the bank. The ropes hang from his neck to their hands, and he
// comes down on his side towards them.
function pullOsirisDown(age, time) {
  const { x, z } = OSIRIS_SPOT;
  const [tight, down] = OSIRIS;
  const share = clamp((age - tight) / (down - tight), 0, 1);
  // He rocks a little further each time, and then he goes.
  const rocking = Math.max(0, Math.sin(share * 19)) * 0.09 * share;
  const lean = share < 0.72 ? rocking : rocking * 0.3 + ((share - 0.72) / 0.28) ** 2.2;
  leanOsiris(age < down ? lean : 0);
  const angle = lean * 1.45;
  const [neckX, neckY] = [x - NECK * Math.sin(angle), 0.1 + NECK * Math.cos(angle)];
  const pulled = share * 0.6;
  ROPES.forEach((across, line) => {
    const handX = x - 2.3 - pulled;
    for (let i = 0; i < MEN_ON_A_ROPE; i++) {
      const number = NUMBER + 100 + line * 10 + i;
      const at = [handX - 0.1 - i * 0.34, z + across * (1 + i * 0.12)];
      // They come round the back of the city, while the last of the guard is still fighting.
      const arriving = (age - FIRE - unevenness(number, 1) * 0.8) * RUNNING;
      const from = [x + 5.5, z - 3.6];
      if (arriving < 0 || runs([from, [x - 1.5, z - 2.4], at], arriving, number, "axe")) {
        continue;
      }
      if (age < down) {
        const pose = walkPose(pulled * 9 + i + Math.sin(time * 5) * 0.3, 0.9, "haul");
        drawRunner(...at, -Math.PI / 2, pose, number);
      } else {
        // Then they go at the pieces.
        const side = (line + i) % 2 ? 1 : -1;
        const place = [x - 0.85 - ((i * 3 + line) / 11) * 1.9, z + side * (0.62 + line * 0.08)];
        const since = (age - down - 0.35) * RUNNING;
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
    if (age > tight - 0.4 && age < down) {
      const handY = standingHeight(handX, z + across) + 0.36;
      const [dx, dy, dz] = [handX - neckX, handY - neckY, across];
      const flat = Math.hypot(dx, dz);
      const middle = [neckX + dx / 2, (neckY + handY) / 2, z + dz / 2];
      const length = Math.hypot(flat, dy);
      putThing("ropeAlong", ...middle, Math.atan2(dx, dz), [1.8, 1.8, length], -Math.atan2(dy, flat));
    }
  });
}

let shownAt = 0;
const since = (moment, age) => shownAt < moment && age >= moment;

// Time nearly stops for a moment when the lines meet, and when the last man falls.
const SLOW = [
  [IMPACT - 0.12, IMPACT + 0.22],
  [OVER - 0.2, OVER + 0.25],
];
const pace = (age) => (raid.city >= 0 && SLOW.some(([from, to]) => age > from && age < to) ? 0.3 : 1);

export function animateRaid(seconds, time) {
  if (raid.scene < 0) {
    return;
  }
  const city = raid.scene;
  const model = cityModels[city];
  const { x, z } = model;
  if (!shownAt || raid.age < shownAt) {
    shownAt = 0;
    raid.side = sideTheyComeFrom(model, city);
  }
  const age = (raid.age += Math.min(seconds, 0.4) * pace(raid.age));
  if (raid.city >= 0) {
    raid.age = Math.min(raid.age, RAID_LASTS + 1);
  } else if (age > HOME_AGAIN) {
    raid.scene = -1;
    battle = null;
    shownAt = 0;
    sendAway(null);
    return;
  }
  const { side } = raid;
  const atAbydos = city === ABYDOS;
  const plan = battleNow(model, side, city);
  const floor = floorOf(side, x + side * LINE, frontZ(z));
  if (!raid.fights.length) {
    raid.fights = plan.duels.map(({ spot, from, to, levels }) => {
      const [fightX, fightZ] = floor.at(spot);
      return {
        x: fightX,
        z: fightZ,
        y: levels ? Math.max(...levels) : 0,
        from: from + (levels ? 0 : 0.8),
        to: to + 0.5,
      };
    });
  }
  sendAway(null);
  if (raid.city >= 0) {
    happens(plan, floor, model, age, atAbydos);
  }
  const gate = floor.from({ x, z: z + HALF_DEPTH });
  drawBattle(plan, floor, gate, age, {
    bankAt: (u) => bank(floor, u),
    atWork: breakThings(model, side, floor, age, time),
    roofAt: plan.roofAt,
  });
  if (atAbydos) {
    dressedAs(plan.army.costume, () => pullOsirisDown(age, time));
  }
  people(model, side, age);
  flames(model, age, time);
  for (const [moment, dustX, dustZ, size] of fallingWalls(model, city)) {
    drawDust(dustX, dustZ, age - moment, size, moment);
  }
  shownAt = age;
  sendAway(runaway);
}

// Where and when something heavy comes down.
function fallingWalls({ x, z }, city) {
  const falls = [];
  for (let moment = WALLS[0]; moment < WALLS[1]; moment += 0.55) {
    const across = unevenness(moment, 3) - 0.5;
    falls.push([moment, x + across * 3.4, z + HALF_DEPTH + 0.1 - ((moment - WALLS[0]) / 8) * 2, 2]);
  }
  if (state.cities[city].statue) {
    falls.push([GOD - 0.05, x + 1.25, z + HALF_DEPTH + 0.62, 2.6], [GOD, x + 1.7, z + HALF_DEPTH + 0.9, 2.2]);
  }
  if (city === ABYDOS) {
    for (let i = 0; i < 4; i++) {
      falls.push([OSIRIS[1] - 0.05 + i * 0.05, OSIRIS_SPOT.x - 0.4 - i * 0.7, OSIRIS_SPOT.z + 0.3, 2.6]);
    }
  }
  return falls;
}

// What is said, heard and felt at each moment. `raid.tell` moves the view and puts words on the map.
function happens(plan, floor, model, age, atAbydos) {
  const { x, z } = model;
  const tell = (moment, what, where) => since(moment, age) && raid.tell?.(what, where);
  const at = (u, v = 0) => {
    const [placeX, placeZ] = floor.at({ u, v });
    return { x: placeX, z: placeZ };
  };
  tell(0.02, "coming", at(1.6));
  tell(SEEN + 1.2, "comes" + plan.army.comes, at(1.4));
  tell(IMPACT - 0.5, "clash", at(0.6));
  tell(IMPACT + 1.9, "pairs", at(-0.2, -0.6));
  for (const { at: moment, spot, levels } of plan.close) {
    tell(moment, levels ? "roofs" : "duel", { ...at(spot.u, spot.v), y: levels ? Math.max(...levels) : 0 });
  }
  tell(OVER - 2.6, plan.ending, at(0.5));
  tell(OVER + 0.7, "breaking", { x, z });
  tell(OVER + 3.4, null);
  if (atAbydos) {
    tell(OSIRIS[0] + 0.2, "osiris", OSIRIS_SPOT);
    tell(OSIRIS[0] + 2.8, null);
  }
  if (since(FIRE, age) || since(GOD, age) || (atAbydos && since(OSIRIS[1], age))) {
    showState();
  }
  if (since(SEEN, age)) {
    sound.sfx("horn");
  }
  plan.sounds.forEach((one) => since(one.at, age) && sound.sfx(one.name));
  if (plan.arrows.some((arrow) => since(arrow.at, age))) {
    sound.sfx("arrows");
  }
  if (since(IMPACT, age)) {
    sound.sfx("heavy");
    shakeView(0.16);
  }
  if (since(OVER, age)) {
    sound.sfx("heavy");
    shakeView(0.06);
  }
  fallingWalls(model, raid.scene).forEach(([moment, , , size], i) => {
    if (since(moment, age) && (i % 2 || size > 2.3)) {
      sound.sfx("heavy");
      shakeView(size > 2.3 ? 0.13 : 0.03);
    }
  });
}
