// A city being taken. The enemy runs in along the bank from outside, in their own clothes and behind their own pole. The
// people of the city see them, and run the other way. The guard comes out to stop them, and is beaten. Then the enemy
// burns the houses and breaks the walls from the gate backwards. Outside Abydos they put ropes round the great Osiris
// and pull him over. None of them has ever cut stone, so they hit whatever they can reach. raid-clock.js says when.
import { Color } from "three";
import { cityModels } from "../art/city-models.js";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { leanOsiris } from "../art/osiris-statue.js";
import { stamp } from "../art/shapes.js";
import { putThing } from "../art/river-life-models.js";
import { showState } from "../art/show-state.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { OSIRIS_SPOT, unevenness } from "../map/land-spots.js";
import { farFromStreams } from "../map/waters.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { ABYDOS } from "../rules/upkeep.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { puffAt } from "./dust.js";
import { drawAt } from "./land-people.js";
import { manLook } from "./looks.js";
import { PERSON_SIZE } from "./people.js";
import { jobPose, walkPose } from "./poses.js";
import { CLASH, FIRE, GOD, OSIRIS, raid, RAID_LASTS, runsFromRaid, SEEN, WALLS } from "./raid-clock.js";
import { standingHeight, waterTop } from "./river-people.js";
import { dressedAs, drawPerson, emptyTheLand } from "./skeleton.js";

const NUMBER = 9000;
const RUNNING = 2.9; // how fast they come
const FLEEING = 1.7;
const KNEES = 0.11;
const STRIDE = 0.075;
// Nobody could take them for Egyptians. src/art/people-models.js says where the clothes come from.
const COSTUMES = {
  libya: {
    skin: new Color(1.14, 1.08, 1.02),
    head: "libyanHead",
    chest: "libyanCloak",
    kilt: "libyanKilt",
    far: new Color(0.95, 0.35, 0.28),
  },
  kush: {
    skin: new Color(0.5, 0.42, 0.38),
    head: "kushHead",
    chest: "kushSash",
    kilt: "kushKilt",
    far: new Color(0.8, 0.4, 0.2),
  },
  coast: {
    skin: new Color(1.04, 0.98, 0.94),
    head: "coastHead",
    chest: "coastCorslet",
    kilt: "coastKilt",
    far: new Color(0.65, 0.45, 0.85),
  },
};
for (const costume of Object.values(COSTUMES)) {
  costume.shield = "roundShield";
}
const JOBS = ["chop", "maul", "chop", "drill"];
const CARRIED = { chop: "axe", maul: "maul", drill: "spear" };
const LOADS = ["basket", "stick", "carriedJar", undefined, "sheaf"];
const FIGHTING = [0.56, 0.9]; // the part of the drill where the spear is down and thrusts

// Whoever goes through a ditch or an arm of the river is in it to the knees.
const drawRunner = (x, z, ...how) => drawAt(x, z, ...how, farFromStreams(x, z) > 0 ? 0 : -KNEES);

const isDry = (x, z) =>
  Math.abs(z - riverZ(x)) > riverHalfWidth(x) + 0.1 && standingHeight(x, z) > waterTop() + 0.05;

// Which side they come from: 1 or -1, whichever has more dry ground to run over. At Abydos it's the side away from
// Osiris and Hermopolis.
function sideTheyComeFrom({ x, z }, city) {
  if (city === ABYDOS) {
    return 1;
  }
  const dry = (side) =>
    [3, 4, 5, 6, 7, 8, 9, 10].filter((away) => isDry(x + side * away, z + HALF_DEPTH + 0.9)).length;
  return dry(-1) > dry(1) ? -1 : 1;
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

// Where the fight in front of the gate is, and how the enemy stands there: three deep, facing the guard.
const LINE = HALF_WIDTH + 1.15;
const frontZ = (z) => z + HALF_DEPTH + 0.95;
const rankOf = (i) => ({ deep: Math.floor(i / 6), across: (i % 6) - 2.5 });

function fightingPose(time, i) {
  const share = FIGHTING[0] + ((((time * 0.17 + i * 0.37) % 1) + 1) % 1) * (FIGHTING[1] - FIGHTING[0]);
  return jobPose("drill", share * 9);
}

function raiders(model, side, places, age, time) {
  const { x, z } = model;
  const spots = places.map((post, i) => {
    const { deep, across } = rankOf(i);
    const number = NUMBER + i;
    const uneven = unevenness(i, 4.3);
    const inLine = [x + side * (LINE + 0.55 + deep * 0.5 + uneven * 0.15), frontZ(z) + across * 0.3];
    const from = [inLine[0] + side * 8.5, inLine[1] + across * 0.12];
    return { post, i, number, uneven, inLine, from, deep };
  });
  for (const { post, i, number, uneven, inLine, from, deep } of spots) {
    const job = post.god ? JOBS[i % 2] : JOBS[i % 4];
    const carried = i === 8 ? "warPole" : i % 5 === 2 ? "torch" : deep ? CARRIED[job] : "spear";
    const start = deep * 0.12 + uneven * 0.25;
    if (runs([from, inLine], (age - start) * RUNNING, number, carried)) {
      continue;
    }
    const breaksThrough = CLASH[1] - 0.4 + deep * 0.15 + uneven * 0.4;
    if (age < breaksThrough) {
      // The front rank fights. Behind them they shout and shake what they're holding.
      const pose = deep ? walkPose(time * 5 + i, 0.35, carried, time) : fightingPose(time, i);
      drawRunner(...inLine, (-side * Math.PI) / 2, pose, number);
      continue;
    }
    const round = [
      [x + side * (HALF_WIDTH + 0.95), frontZ(z)],
      ...(Math.sign(post.x - x) !== side && Math.abs(post.x - x) > HALF_WIDTH
        ? [[x - side * (HALF_WIDTH + 0.95), frontZ(z)]]
        : []),
    ];
    if (runs([inLine, ...round, [post.x, post.z]], (age - breaksThrough) * RUNNING, number, carried)) {
      continue;
    }
    // When there's nothing left to hit, some shout about it, and others carry off what they can.
    const done = (post.god ? GOD : WALLS[1]) + 0.5 + uneven;
    if (age > done && i % 3 === 0) {
      runs([[post.x, post.z], ...round.reverse(), from], (age - done) * 1.3, number, "basket", 0.9);
    } else {
      const pose = jobPose(age > done ? "protest" : job, time * (age > done ? 1.6 : 4.4 + uneven) + i * 1.9);
      drawRunner(post.x, post.z, post.facing + (unevenness(i, 8) - 0.5) * 0.6, pose, number);
    }
  }
}

// The city's own soldiers, with their spears and their big shields of cowhide. They come out of the gate, stand in a line
// in front of the enemy, and go down one after the other.
const GUARDS = 7;
function guard({ x, z }, side, age, time) {
  for (let i = 0; i < GUARDS; i++) {
    const number = NUMBER + 200 + i;
    const across = i - (GUARDS - 1) / 2;
    const place = [x + side * (LINE - 0.12 - (i % 2) * 0.12), frontZ(z) + across * 0.3];
    const gate = [x + across * 0.05, z + HALF_DEPTH];
    const out = (age - SEEN - i * 0.12) * RUNNING;
    if (out < 0 || runs([gate, [x + side * 0.4, frontZ(z)], place], out, number, "spear")) {
      continue;
    }
    const falls = CLASH[0] + 1.2 + ((i * 3) % GUARDS) * ((CLASH[1] - CLASH[0] - 1.2) / GUARDS);
    const down = clamp((age - falls) / 0.5, 0, 1);
    const facing = (side * Math.PI) / 2;
    if (down === 0) {
      drawRunner(...place, facing, fightingPose(time + 1.3, i), number);
    } else {
      fallen(place, facing, down * down, number);
    }
  }
}

// On his back, with his feet towards whoever did it.
function fallen([x, z], turn, down, number) {
  stamp.position.set(x, standingHeight(x, z) + down * 0.06, z);
  stamp.rotation.set((-down * Math.PI) / 2, turn, 0, "YXZ");
  stamp.scale.setScalar(PERSON_SIZE * 0.86);
  stamp.updateMatrix();
  drawPerson(stamp.matrix, jobPose("watch", 0), manLook(number));
  stamp.rotation.set(0, 0, 0, "XYZ");
}

// They're going about their day when somebody points. Then they run away from the enemy, along the river, with their
// children and whatever they were carrying.
const PEOPLE = 20;
function people({ x, z }, side, age, time) {
  for (let i = 0; i < PEOPLE; i++) {
    const uneven = unevenness(i, 6.1);
    const number = NUMBER + 60 + i;
    const child = i % 4 === 3;
    const outside = i < 9;
    const at = outside
      ? [x + side * (1.5 - uneven * 1.5) * (i % 2 ? 1 : -0.6), frontZ(z) - 0.15 + unevenness(i, 2.7) * 0.8]
      : [x, z + HALF_DEPTH];
    const starts = SEEN + 0.5 + (outside ? uneven * 0.7 : 0.6 + (i - 9) * 0.2);
    const front = frontZ(z) + (uneven - 0.4) * 0.6;
    const far = x - side * 7;
    const river = riverZ(far);
    const beside = river + Math.sign(z - river) * (riverHalfWidth(far) + 0.9 + uneven);
    const points = [at, [x - side * 2.6, front], [far, beside], [x - side * 15, beside]];
    if (age < starts) {
      if (outside && isDry(...at)) {
        const sees = age > SEEN - 0.5 + uneven * 0.4;
        const pose = sees
          ? jobPose(i % 3 ? "shadeEyes" : "protest", time)
          : jobPose(i % 3 ? "talk" : "grind", time * 2 + i);
        drawRunner(...at, sees ? (side * Math.PI) / 2 : uneven * 6, pose, number);
      }
      continue;
    }
    const gone = (age - starts) * FLEEING * (0.9 + uneven * 0.3);
    runs(points, gone, number, i % 5 === 0 || child ? undefined : LOADS[i % LOADS.length]);
    if (outside && i % 3 === 0 && isDry(...at)) {
      putThing("emptyBasket", at[0], standingHeight(...at), at[1], i, 1.1, 0.9);
    }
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
    if (grown > 0) {
      const flicker = 1 + Math.sin(time * 11 + i * 2) * 0.16 + Math.sin(time * 17 + i) * 0.1;
      const [fireX, fireZ] = [x + across, z + on];
      const size = grown * (0.95 + (i % 3) * 0.25);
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
      // They come round the back of the city, once the guard is down.
      const arriving = (age - CLASH[1] - unevenness(number, 1) * 0.8) * RUNNING;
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

export function animateRaid(seconds, time) {
  if (raid.city < 0) {
    shownAt = 0;
    emptyTheLand(null);
    return;
  }
  const { city } = raid;
  const age = (raid.age = Math.min(RAID_LASTS, raid.age + Math.min(seconds, 0.4)));
  const model = cityModels[city];
  const { x, z } = model;
  const atAbydos = city === ABYDOS;
  const side = sideTheyComeFrom(model, city);
  const tell = (moment, what, where) => since(moment, age) && raid.tell?.(what, where);
  tell(0.05, "coming", { x: x + side * 4.2, z: frontZ(z) });
  tell(SEEN + 1.5, "flee", { x: x - side * 0.8, z: frontZ(z) });
  tell(CLASH[0], "guard", { x: x + side * LINE, z: frontZ(z) });
  tell(FIRE, "breaking", { x, z });
  tell(FIRE + 2.6, null);
  if (atAbydos) {
    tell(OSIRIS[0] - 0.4, "osiris", OSIRIS_SPOT);
    tell(OSIRIS[0] + 2.4, null);
  }
  if (since(FIRE, age) || since(GOD, age) || (atAbydos && since(OSIRIS[1], age))) {
    showState();
  }
  if (since(SEEN, age)) {
    sound.sfx("gong");
  }
  // Dust where the walls are coming down.
  for (let moment = WALLS[0]; moment < WALLS[1]; moment += 1.1) {
    if (since(moment, age)) {
      const across = unevenness(moment, 3) - 0.5;
      puffAt(x + across * 2.6, z + HALF_DEPTH - ((moment - WALLS[0]) / 8) * 2);
      sound.sfx("heavy");
    }
  }
  if (atAbydos && since(OSIRIS[1], age)) {
    puffAt(OSIRIS_SPOT.x - 1.5, OSIRIS_SPOT.z);
    sound.sfx("heavy");
  }
  if (state.cities[city].statue && since(GOD, age)) {
    puffAt(x + 1.25, z + HALF_DEPTH + 0.62);
    sound.sfx("heavy");
  }
  shownAt = age;
  emptyTheLand(null);
  dressedAs(COSTUMES[state.invasion?.foe] ?? COSTUMES.libya, () => {
    raiders(model, side, posts(model, !!state.cities[city].statue), age, time);
    if (atAbydos) {
      pullOsirisDown(age, time);
    }
  });
  guard(model, side, age, time);
  people(model, side, age, time);
  flames(model, age, time);
  // Everybody else nearby has run away, but the boatmen are safe on the water.
  emptyTheLand(
    (atX, atZ) => age > SEEN && runsFromRaid(atX) && Math.abs(atZ - riverZ(atX)) > riverHalfWidth(atX),
  );
}
