// Who comes to see the royal barge: children and townspeople walk out onto the dock of their city as it passes,
// farmers from the fields nearby join them, and everybody goes home afterwards.
import { isSeenAsHeld } from "./raid-clock.js";
import { cityModels, DOCK_TOP } from "../art/city-models.js";
import { cityCovers } from "../art/great-city.js";
import { stamp } from "../art/shapes.js";
import { clamp, lerp } from "../lib/maths.js";
import { fromRiver, PALACE_QUAY_X, riverZ } from "../map/geography.js";
import { fieldEdge, quayEdge, riverHalfWidth, standsOnIsland } from "../map/river-shape.js";
import { hatesKing } from "../rules/cities.js";
import { isCircled } from "../rules/animal-attacks.js";
import { state } from "../rules/state.js";
import { barge } from "./boats.js";
import { bargeZ, noticesBarge, stillToCome, turnBetween, WORKERS_NOTICE } from "./noticing.js";
import { childLook, townLook } from "./looks.js";
import { PERSON_SIZE } from "./people.js";
import { jobPose, walkPose } from "./poses.js";
import { drawPerson } from "./skeleton.js";
import { isHere, isWall, stepsAside } from "./step-aside.js";

const CHILDREN = 3;
const TOWNSPEOPLE = 5;
const PALACE_PEOPLE = 6;
const CHILD_SIZE = 0.82;
const CHILD_HEAD = 1.32;
const CHILD_SPEED = 3.7;
const TOWN_SPEED = 2.9;
// People hear that the barge is coming long before they see it.
const DOCK_NOTICE = 34;
const WAVE_FROM = 14;

// Farmers come to a dock on their own bank if it is this close, until there is no more room.
const FARMERS_WALK = 9.5;
const FARMERS_AT_A_DOCK = 12;

const GROUND = 0.07;

const crowd = {};
let farmersAt = {};

export function facingBarge(x, z) {
  return Math.atan2(barge.st.x - x, bargeZ(barge) - z);
}

// How far somebody has turned from their work to the barge, from 0 to 1. Some take a moment longer.
export function watchAmount(watcher, seconds, number) {
  const looking = noticesBarge(barge, watcher.x, watcher.z, WORKERS_NOTICE - (number % 4) * 1.5);
  watcher.watch = clamp((watcher.watch || 0) + (looking ? 1 : -1) * seconds * 3.2, 0, 1);
  return watcher.watch * watcher.watch * (3 - 2 * watcher.watch);
}

// Most only look. A few shade their eyes, and a few wave.
export function watchingPose(number) {
  return ["watch", "shadeEyes", "watch", "wave", "watch"][number % 5];
}

// The dock of a city: its bank, and how far the water's edge and the city wall are from the middle of the river.
function dockOf(index) {
  const city = cityModels[index];
  const middle = riverZ(city.x);
  return {
    x: city.x,
    middle,
    side: city.z > middle ? 1 : -1,
    water: quayEdge(city.x, city.z > middle ? 1 : -1),
    wall: (city.z - middle) * (city.z > middle ? 1 : -1) - 1.4,
    cityZ: city.z,
  };
}

function spotBy(dock, across, away) {
  return [dock.x + across, dock.middle + dock.side * away];
}

// Nobody comes out for a pharaoh their city can't stand.
function welcomes(city) {
  return !city.dead && !isSeenAsHeld(city) && city.stage !== 2 && !hatesKing(city);
}

export function startFarmersCount() {
  farmersAt = {};
}

// Where a farmer goes to see the barge, if a dock is near enough and has room.
export function farmersPlaceAtDock(x, side, number) {
  let best = -1;
  let nearest = FARMERS_WALK;
  state.cities.forEach((city, index) => {
    const model = cityModels[index];
    const distance = Math.abs(model.x - x);
    if (standsOnIsland(model.x, model.z)) {
      return;
    }
    if (distance < nearest && welcomes(city) && model.z > riverZ(model.x) === side > 0) {
      best = index;
      nearest = distance;
    }
  });
  if (best < 0) {
    return null;
  }
  const place = (farmersAt[best] = (farmersAt[best] ?? -1) + 1);
  if (place >= FARMERS_AT_A_DOCK) {
    return null;
  }
  const dock = dockOf(best);
  if (!noticesBarge(barge, dock.x, dock.middle, DOCK_NOTICE - 6 - (number % 5) * 1.6)) {
    return null;
  }
  const across = (place % 2 ? 1 : -1) * (0.95 + (Math.floor(place / 2) % 3) * 0.4 + (number % 3) * 0.06);
  const dry = state.season === 0 ? fieldEdge(dock.x + across) + 0.22 : dock.water + 0.5;
  const x2 = dock.x + across;
  return [x2, riverZ(x2) + dock.side * (dry + Math.floor(place / 6) * 0.4)];
}

function lengthOf(path) {
  let length = 0;
  for (let i = 1; i < path.length; i++) {
    length += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  }
  return length;
}

function pointOn(path, walked) {
  let left = walked;
  for (let i = 1; i < path.length; i++) {
    const [fromX, fromZ] = path[i - 1];
    const [toX, toZ] = path[i];
    const length = Math.hypot(toX - fromX, toZ - fromZ);
    if (left <= length || i === path.length - 1) {
      const share = length ? clamp(left / length, 0, 1) : 1;
      return {
        x: lerp(fromX, toX, share),
        z: lerp(fromZ, toZ, share),
        facing: Math.atan2(toX - fromX, toZ - fromZ),
      };
    }
    left -= length;
  }
}

// Open ground near the walls for a game of tag, with a free way down to the dock, or null. Looked for once a season.
const PLAYS = 0.34;
const GOODS_LIE = 3.1; // on that side of the dock (src/daily-life/goods-boat.js)
const grounds = new Map();
function playground(index, dock) {
  const last = grounds.get(index);
  if (last?.turn === state.turn) {
    return last.at;
  }
  const free = (x, z) => !isWall(x, z);
  const openTo = ([fromX, fromZ], [toX, toZ]) => {
    const steps = Math.ceil(Math.hypot(toX - fromX, toZ - fromZ) / 0.12);
    return Array.from({ length: steps + 1 }, (_, i) => i / steps).every((share) =>
      free(lerp(fromX, toX, share), lerp(fromZ, toZ, share)),
    );
  };
  const roomAround = (x, z) =>
    Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2).every(
      (angle) => free(x + Math.cos(angle) * PLAYS, z + Math.sin(angle) * PLAYS) && free(x, z),
    );
  const landing = spotBy(dock, 0, dock.wall);
  let best = null;
  for (let across = -4.4; across <= 4.6; across += 0.2) {
    for (let away = 0; away < 3; away += 0.2) {
      const at = [dock.x + across, landing[1] + dock.side * (away - 0.8)];
      if (across > 0 && across < GOODS_LIE) {
        continue;
      }
      const far = Math.hypot(across, away);
      if (
        (best && far >= best.far) ||
        Math.abs(across) < 1.3 ||
        !roomAround(...at) ||
        !roomAround(at[0] + Math.sign(across) * 0.62, at[1])
      ) {
        continue;
      }
      // Straight to the dock, or first along the walls.
      const corner = [at[0], landing[1]];
      const path = [
        [at, landing],
        [at, corner, landing],
      ].find((points) => points.slice(1).every((point, i) => openTo(points[i], point)));
      best = path ? { far, path } : best;
    }
  }
  grounds.set(index, { turn: state.turn, at: best?.path ?? null });
  return best?.path ?? null;
}

const NUMBERS = "watcher-"; // tells them apart from everybody else

// Moves one person along their path to the dock or back, and draws them. They are out of sight indoors.
function animateVisitor(key, seconds, time, { path, coming, child, number, indoors, deckFrom, deckTop }) {
  const person = crowd[key] || (crowd[key] = { walked: 0, turn: 0, play: 1, height: GROUND });
  const length = lengthOf(path);
  const speed = child ? CHILD_SPEED : TOWN_SPEED * (0.92 + (number % 4) * 0.05);
  person.walked = clamp(person.walked + (coming ? 1 : -1) * speed * seconds, 0, length);
  const atHome = person.walked === 0;
  // Where the city has grown over the place where the children play, they come out of its houses.
  if (atHome && (indoors || cityCovers(...path[0], 0.02))) {
    return;
  }
  const there = person.walked === length;
  const spot = pointOn(path, person.walked);
  let { x, z, facing } = spot;
  let hop = 0;
  let walks = false;
  let pose;
  person.play = clamp(person.play + (atHome ? 1 : -1) * seconds * 3, 0, 1);
  if (there && coming) {
    facing = facingBarge(x, z);
    const near = barge.moving && stillToCome(barge, x) < WAVE_FROM;
    hop = child && near ? Math.max(0, Math.sin(time * 9 + number * 2)) * 0.09 : 0;
    const wave = child ? (number % 3 === 1 ? "waveBoth" : "wave") : watchingPose(number + 2);
    pose = jobPose(near ? wave : "watch", time * 3 + number);
  } else if (atHome && number % CHILDREN === 2) {
    facing = 1;
    pose = jobPose("sit", time + number);
  } else {
    if (!coming) {
      facing += Math.PI;
    }
    if (child && number % CHILDREN < 2) {
      // A game of tag beside the wall.
      const round = time * 2.6 + number * Math.PI * 0.8;
      x += Math.cos(round) * 0.3 * person.play;
      z += Math.sin(round) * 0.26 * person.play;
      if (atHome) {
        facing = -round;
      }
    }
    walks = !atHome;
    pose = walkPose(time * (child ? 12 : 9) + number, 1, undefined, time * 3 + number, true);
  }
  const deck = deckFrom.side * (z - deckFrom.middle) < deckFrom.away && Math.abs(x - deckFrom.x) < 0.7;
  person.height = lerp(person.height, deck ? deckTop : GROUND, 1 - Math.exp(-seconds * 14));
  person.turn = turnBetween(person.turn, facing, 1 - Math.exp(-seconds * 12));
  const who = NUMBERS + key;
  if (walks) {
    const aside = stepsAside(who, x, person.height, z, facing);
    x += Math.cos(facing) * aside;
    z -= Math.sin(facing) * aside;
  }
  isHere(who, x, person.height, z, person.turn, who, walks);
  stamp.position.set(x, person.height + hop, z);
  stamp.rotation.set(0, person.turn, 0);
  stamp.scale.setScalar(
    child ? CHILD_SIZE * (0.92 + 0.1 * ((number * 0.37) % 1)) : PERSON_SIZE * (0.94 + 0.02 * (number % 4)),
  );
  stamp.updateMatrix();
  drawPerson(stamp.matrix, pose, child ? childLook(number) : townLook(number + 3), child ? CHILD_HEAD : 1);
}

export function animateDockCrowds(seconds, time) {
  state.cities.forEach((city, index) => {
    if (city.dead || isCircled(index)) {
      return;
    }
    const dock = dockOf(index);
    // They also stay while the barge is tied up there.
    const visiting = state.port === index && !state.portOld && !barge.moving;
    const notices = (late) =>
      welcomes(city) && (visiting || noticesBarge(barge, dock.x, dock.middle, DOCK_NOTICE - late));
    const deckFrom = { x: dock.x, middle: dock.middle, side: dock.side, away: dock.wall + 0.15 };
    const beside = dock.x - 2.2;
    const front = dock.cityZ - dock.side * 1.45;
    const plays = playground(index, dock);
    for (let member = 0; member < (plays ? CHILDREN : 0); member++) {
      animateVisitor("child" + index + "-" + member, seconds, time, {
        path: [
          [plays[0][0] + (member < 2 ? 0 : Math.sign(plays[0][0] - dock.x) * 0.62), plays[0][1]],
          ...plays.slice(1),
          spotBy(dock, (member - 1) * 0.36, dock.water + 0.08),
        ],
        coming: notices(member * 2),
        child: true,
        number: index * CHILDREN + member,
        deckFrom,
        deckTop: DOCK_TOP,
      });
    }
    // The city gate faces south on the map, so on the east bank they come round the side of the wall.
    const gate = [dock.x, dock.cityZ + 0.95];
    const round =
      dock.side > 0
        ? [
            [beside, dock.cityZ + 1.4],
            [beside, front],
          ]
        : [];
    for (let member = 0; member < TOWNSPEOPLE; member++) {
      animateVisitor("town" + index + "-" + member, seconds, time, {
        path: [
          gate,
          ...round,
          spotBy(dock, 0, dock.wall),
          spotBy(dock, member % 2 ? 0.17 : -0.17, dock.water + 0.42 + Math.floor(member / 2) * 0.36),
        ],
        coming: notices(4 + member * 2.2),
        number: index * TOWNSPEOPLE + member,
        indoors: true,
        deckFrom,
        deckTop: DOCK_TOP,
      });
    }
  });
  const quay = { x: PALACE_QUAY_X, middle: riverZ(PALACE_QUAY_X), side: -1 };
  const water = riverHalfWidth(PALACE_QUAY_X);
  for (let member = 0; member < PALACE_PEOPLE; member++) {
    animateVisitor("palace" + member, seconds, time, {
      path: [
        spotBy(quay, 0, fromRiver(6)),
        spotBy(quay, member % 2 ? 0.32 : -0.32, water + 0.6 + Math.floor(member / 2) * 0.5),
      ],
      coming: noticesBarge(barge, quay.x, quay.middle, 26 - member * 1.5),
      number: member,
      indoors: true,
      deckFrom: { x: quay.x, middle: quay.middle, away: fromRiver(4.6) },
      deckTop: 0.13,
    });
  }
}
