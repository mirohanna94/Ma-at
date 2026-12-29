// The office where the season's orders are written. You stand behind the scribe. Five scrolls lie on the floor around them: one for the cities, and
// one for each kind of work. You work on two at once, the cities and the orders you're giving, while the other three lie rolled up
// within reach. Before you seal the season you step back and look at all five.
/* global CREW_CITIES */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { courtFaces, newCourt, whoComesIn } from "./court.js";
import { BLACK, dab, JOBS, PARTS, RED, wetness, widthOf, words } from "./ink.js";
import { familyFaces, whoAsksAtHome } from "./family.js";
import { Office } from "./office.js";
import { makeBrush, NIB, overNib, Reach } from "./reach.js";
import { POSES, Scribe } from "./scribe.js";
import { Patch, Scroll, setPaper } from "./scroll.js";
import {
  canFeed,
  cannotGo,
  cityOf,
  crewsAt,
  groupName,
  guildName,
  guildOf,
  harvestOf,
  leftWithoutExperts,
  nameOf,
  newGuilds,
  nextEgypt,
  nextSeason,
  sealFile,
  state,
  tagName,
} from "./season.js";
import {
  CITIES_SCROLL,
  clayBox,
  rowAt,
  drawCities,
  drawCityHeap,
  drawLabel,
  drawOrder,
  drawWork,
  heapBox,
  jobAt,
  orderBox,
  orderInk,
  page,
  pictures,
  redBox,
  redInk,
  homeSpot,
  jobSpot,
  LABEL,
  PART_OF,
  setPage,
  sizeOf,
  UNIT,
} from "./sheet.js";
import { sound } from "./sound.js";
import { explain, goalMovesOn, goals, greeting, invites, setGoal, VIZIER_FACE, writePlan } from "./vizier.js";

const $ = (id) => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let hurry = false; // you touched something while an order was being written, so the brush finishes at once
const waiting = []; // and what you touched
const rest = (ms) => new Promise((done) => setTimeout(done, still || hurry ? 0 : ms));

// ---------- the room ----------
const renderer = new THREE.WebGLRenderer({ canvas: $("room"), antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color("#140b05");
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
scene.add(new THREE.HemisphereLight("#fff0d4", "#7a5230", 1.75));
const lamp = new THREE.DirectionalLight("#ffe2b0", 2.1);
lamp.position.set(-4.5, 7.5, -4);
lamp.castShadow = true;
lamp.shadow.mapSize.set(2048, 2048);
Object.assign(lamp.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
lamp.shadow.bias = -0.0006;
lamp.shadow.normalBias = 0.012;
lamp.shadow.radius = 5;
scene.add(lamp);

let dirty = true;
const running = new Set();
function animate(ms, step, ease = (t) => t * t * (3 - 2 * t)) {
  return new Promise((done) => {
    const start = performance.now();
    const run = (now) => {
      const t = still || hurry ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      step(ease(t));
      dirty = true;
      if (t === 1) {
        running.delete(run);
        done();
      }
    };
    running.add(run);
  });
}
function loop(now) {
  running.forEach((run) => run(now));
  if (dirty) {
    dirty = false;
    settle();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
}
const frame = () => new Promise(requestAnimationFrame);

// ---------- the camera ----------
const eye = { at: new THREE.Vector3(), tilt: 1, far: 10 };
function look({ at, tilt, far }) {
  camera.position.set(at.x, at.y + Math.sin(tilt) * far, at.z + Math.cos(tilt) * far);
  camera.lookAt(at);
  camera.updateMatrixWorld();
}
// From where the camera sees all of a part of the table, with some room at the edges.
function seeing([left, top, wide, tall], tilt, [padX, padTop, padBottom]) {
  const at = new THREE.Vector3(left + wide / 2, 0, top + tall / 2);
  const [w, h] = [innerWidth, innerHeight];
  const box = () => {
    const ys = [];
    let x = 0;
    for (const [px, pz] of [
      [left, top],
      [left + wide, top],
      [left, top + tall],
      [left + wide, top + tall],
    ]) {
      const p = new THREE.Vector3(px, 0, pz).project(camera);
      x = Math.max(x, Math.abs(p.x));
      ys.push(p.y);
    }
    return [x, Math.max(...ys), Math.min(...ys)];
  };
  const [mostX, mostUp, mostDown] = [1 - (2 * padX) / w, 1 - (2 * padTop) / h, -1 + (2 * padBottom) / h];
  let far = 1;
  for (let round = 0; round < 5; round++) {
    let [near, away] = [0.3, 30];
    for (let i = 0; i < 26; i++) {
      far = (near + away) / 2;
      look({ at, tilt, far });
      const [x, up, down] = box();
      if (x <= mostX && up - down <= mostUp - mostDown) {
        away = far;
      } else {
        near = far;
      }
    }
    look({ at, tilt, far });
    const [, up, down] = box();
    at.z -=
      ((((mostUp + mostDown) / 2 - (up + down) / 2) * far * Math.tan((camera.fov * Math.PI) / 360)) /
        Math.sin(tilt)) *
      -1;
  }
  look(eye);
  return { at, tilt, far };
}
function flyTo(goal, ms) {
  const [from, to] = [{ at: eye.at.clone(), tilt: eye.tilt, far: eye.far }, goal];
  return animate(ms, (t) => {
    eye.at.lerpVectors(from.at, to.at, t);
    eye.tilt = from.tilt + (to.tilt - from.tilt) * t;
    eye.far = from.far * (to.far / from.far) ** t;
    look(eye);
  });
}

// ---------- what lies on the table ----------
const scrolls = []; // the four kinds of work, and then the cities
const seals = []; // of each group of people
const lumps = []; // the clay that closes each scroll
const patches = {};
let narrow = null;
let open = null; // which work lies beside the cities, or null when you look at all five
let held = null; // the group whose seal is in your hand
let busy = true;
let sealed = false;
let writing = false;
let sharp = 2;
let office = null;

// Where each scroll lies, and how much of the table you see: [left, top, wide, tall].
const besideCities = () => (narrow ? [[231, 0], [0, 668], 231, 62] : [[552, 0], [1016, 74], 0, 164]);
// With all five open they lie in a bow round the scribe, each turned to where they sit.
const BOW = 4600;
function inTheBow(index) {
  const step = [-0.232, -0.116, 0, 0.116, 0.232][(index + 1) % 5] - (index === CITIES_SCROLL ? 0.012 : 0);
  const [wide] = sizeOf(index);
  return [1190 + BOW * Math.sin(step) - wide / 2, BOW * (1 - Math.cos(step)), -step];
}
function placeOf(index) {
  if (!narrow && open === null) {
    return inTheBow(index);
  }
  if (index === CITIES_SCROLL) {
    return [0, 0, open === null ? 0 : -0.006];
  }
  if (open === null) {
    return [
      [231, 0],
      [472, 0],
      [0, 690],
      [241, 690],
    ][index];
  }
  const [working, [x, y], dx, dy] = besideCities();
  if (index === open) {
    return [...working, [0.009, -0.007, 0.006, -0.009][index]]; // nobody lays them down quite straight
  }
  return narrow
    ? [x + (index % 2) * dx, y + Math.floor(index / 2) * dy]
    : [x + [0, 9, -5, 6][index], y + index * dy, [0.03, -0.035, 0.02, -0.025][index]];
}
function view() {
  const [left, top, wide, tall] =
    open === null
      ? narrow
        ? [-6, -24, 712, 1366]
        : [-195, -24, 2675, 850]
      : narrow
        ? [-7, -24, 470, 800]
        : [-12, -24, 1474, 782];
  const high = innerHeight;
  const pads = narrow
    ? [4, 6, open === null ? 62 : 58]
    : open === null
      ? [14, high * 0.23, high * 0.31]
      : [14, 34, 58];
  return seeing(
    [left / UNIT, top / UNIT, wide / UNIT, tall / UNIT],
    narrow ? 1.42 : open === null ? 0.94 : 1.3,
    pads,
  );
}
// The seal of a group lies by its city while they're at home, and otherwise at their work. The scribe can have one in hand.
let inHand = null;
let pressed = null; // or it has just been put down: { crew, spot, deep }
function sealPlace(crew) {
  const job = state.jobs[crew];
  if (job === null) {
    return scrolls[CITIES_SCROLL].spot(...homeSpot(crew), 0.024);
  }
  const scroll = scrolls[PART_OF[job]];
  const [x, y] = jobSpot(job, crewsAt(job).indexOf(crew));
  // One that is rolled up is reached from the outside.
  return y / UNIT < scroll.long - 0.08
    ? scroll.spot(x, y, 0.024)
    : scroll.spot(scroll.wide * 0.85, LABEL / 4, 0.16);
}
function isHidden(crew) {
  const job = state.jobs[crew];
  const scroll = scrolls[job === null ? CITIES_SCROLL : PART_OF[job]];
  const [, y] = job === null ? homeSpot(crew) : jobSpot(job, crewsAt(job).indexOf(crew));
  return y / UNIT > scroll.long - 0.08;
}
const lyingOn = (crew) => (state.jobs[crew] === null ? CITIES_SCROLL : PART_OF[state.jobs[crew]]);
const swing = new THREE.Vector3();
const sliding = new Set();
function settle() {
  if (!scribe) {
    return;
  }
  left.follow();
  right.follow();
  seals.forEach((seal, crew) => {
    if (crew === inHand) {
      // It hangs from the fingers, so it swings behind them a little.
      const was = seal.position.clone();
      seal.position.copy(left.pinch).y -= 0.02;
      swing.lerp(seal.position.clone().sub(was), 0.25);
      seal.rotation.set(
        THREE.MathUtils.clamp(swing.z * 5, -0.35, 0.35),
        seal.rotation.y,
        THREE.MathUtils.clamp(-swing.x * 5, -0.35, 0.35),
      );
      seal.visible = true;
    } else if (pressed?.crew === crew) {
      seal.position.copy(pressed.spot()).y -= pressed.deep || 0;
      seal.rotation.set(0, Math.PI / 2 + scrolls[open].group.rotation.y, 0);
    } else if (!sliding.has(crew)) {
      seal.position.copy(sealPlace(crew));
      seal.rotation.set(0, Math.PI / 2 + scrolls[lyingOn(crew)].group.rotation.y, 0);
      seal.visible = !isHidden(crew);
    }
  });
  hangTag();
  brush.position.copy(right.pinch).sub(overNib(new THREE.Vector3()));
  // The further away the hands are, the more the scribe leans over.
  const far = Math.max(...[left, right].map((one) => scribe.seat.z - one.hand.group.position.z));
  const lean = THREE.MathUtils.clamp(0.24 + (far - 1.9) * 0.2, 0.24, 0.62);
  scribe.lean += (lean - scribe.lean) * 0.2;
  scribe.sit();
}
// The name of whoever you're holding goes along with their seal, and on a laptop you can also read it by pointing at a seal.
let pointed = null; // { crew, x, y }
const onScreen = new THREE.Vector3();
function hangTag() {
  const tag = $("tag");
  const crew = inHand ?? held ?? pointed?.crew ?? null;
  tag.hidden = crew === null || sealed || !!pressed;
  if (tag.hidden) {
    return;
  }
  tag.textContent = tagName(crew);
  let { x, y } = pointed || {};
  if (crew === inHand || crew === held) {
    onScreen.copy(seals[crew].position).project(camera);
    x = ((onScreen.x + 1) / 2) * innerWidth;
    y = ((1 - onScreen.y) / 2) * innerHeight;
  }
  const half = tag.offsetWidth / 2 + 6;
  x = THREE.MathUtils.clamp(x, half, innerWidth - half);
  tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - (narrow ? 30 : 38))}px) translate(-50%, -100%)`;
}
// The heap of one city can be on a patch of its own, so that you see it get smaller or bigger.
let heapOf = null;
let heapNow = 0;
let harvestBefore = 0;
let heapCount = 0;
async function growHeap(city) {
  const count = ++heapCount;
  if (heapOf !== city) {
    heapOf = city;
    heapNow = harvestBefore;
    patches.heap.lay(scrolls[CITIES_SCROLL], heapBox(city));
    drawCityHeap(patches.heap.ctx, city, heapNow);
  }
  const [from, to] = [heapNow, harvestOf(city, held)];
  await animate(1100, (t) => {
    if (count !== heapCount) {
      return;
    }
    heapNow = from + (to - from) * t;
    patches.heap.clear();
    drawCityHeap(patches.heap.ctx, city, heapNow);
  });
}
function heapDone() {
  heapCount++;
  heapOf = null;
  patches.heap.mesh.visible = false;
}
function write(index, more = {}) {
  scrolls[index].draw(
    sharp,
    pictures["papyrus.webp"],
    (ctx) =>
      index === CITIES_SCROLL
        ? drawCities(ctx, { held, growing: heapOf, ...more })
        : drawWork(ctx, index, { held, ...more }),
    index === CITIES_SCROLL ? null : (ctx) => drawLabel(ctx, index),
  );
  dirty = true;
}
const writeAll = () => scrolls.forEach((_, index) => write(index));
function say(text) {
  $("say").textContent = text;
}

// ---------- the scribe ----------
let scribe = null;
let left = null; // the hand that fetches scrolls and seals
let right = null; // the hand with the brush
const brush = makeBrush();
const at = (x, y, above = 0) => new THREE.Vector3(x / UNIT, above, y / UNIT);
// Where the scribe sits. When you lean in you look past them, so only their hands are left.
const sitsAt = () =>
  (narrow ? at(350, 1480, 0.36) : at(1190, 744, 0.36)).add(new THREE.Vector3(0, 0, narrow ? 2.4 : 3));
const seatFor = () =>
  open === null
    ? sitsAt()
    : (narrow ? at(230, 1400, 0.36) : at(725, 880, 0.36)).add(new THREE.Vector3(0, 0, 2.2));
// The palette and the water lie by the hand that writes.
const toolsFor = () =>
  narrow ? (open === null ? at(585, 1130) : at(340, 890)) : open === null ? at(1640, 890) : at(1230, 715);
// An arm comes from its shoulder, so a hand that reaches far across turns with it.
const yawTo = (point, side) =>
  -Math.atan2(point.x - (scribe.seat.x + side * 0.65), scribe.seat.z - point.z) * 0.75;
const resting = (side) => () => {
  const middle = scribe.seat.x * UNIT;
  const point = narrow
    ? at(middle + side * 150, open === null ? 1440 : 850, 0.02)
    : at(middle + side * (open === null ? 330 : 400), open === null ? 1010 : 778, 0.02);
  return side < 0
    ? { point, yaw: -0.18, pitch: 0.05, pose: POSES.rest, by: "tip" }
    : {
        point: overNib(point.add(new THREE.Vector3(0, 0.05, 0))),
        yaw: 0.35,
        pitch: 0.05,
        roll: -0.5,
        pose: POSES.pen,
      };
};
const holding = () => ({
  point: narrow ? at(228, 812, 0.12) : at(531, 764, 0.12),
  yaw: -0.1,
  pitch: 0,
  pose: POSES.seal,
});
const taking =
  (crew, above = 0) =>
  () => {
    const point = sealPlace(crew).add(new THREE.Vector3(0, 0.02 + above, 0));
    return { point, yaw: yawTo(point, -1), pose: above ? POSES.open : POSES.seal };
  };
// On the lower roll of a scroll, where it's pulled open or pushed shut.
const rolling = (index, side) => () => {
  const scroll = scrolls[index];
  const [, lower] = scroll.rolls;
  const point = lower.getWorldPosition(new THREE.Vector3());
  point.y += lower.scale.y * 0.6;
  point.z -= lower.scale.y * 0.4;
  point.x += side * scroll.across * 0.16;
  return {
    point,
    yaw: yawTo(point, side),
    roll: side > 0 ? -0.2 : 0.1,
    pose: side > 0 ? POSES.pen : POSES.roll,
  };
};
// On the upper roll, to keep it where it is while the other hand pulls the lower one open.
const pinning = (index) => () => {
  const scroll = scrolls[index];
  const [upper] = scroll.rolls;
  const point = upper.getWorldPosition(new THREE.Vector3());
  point.y += upper.scale.y * 0.8;
  point.x -= scroll.across * 0.4;
  return { point, yaw: yawTo(point, -1), pitch: 0.05, pose: POSES.rest, by: "tip" };
};
const letGo = () =>
  Promise.all([left.go(inHand === null ? resting(-1) : holding, 650, 0.12), right.go(resting(1), 650, 0.12)]);

const smooth = (t) => t * t * (3 - 2 * t);

// ---------- moving round the table ----------
// Everything goes to where it belongs now: the scrolls slide and roll in the scribe's hands, and you lean in or step back.
// Papyrus wants to stay rolled up: it opens in three pulls, and gives back a little after each one.
function inPulls(t) {
  const pull = Math.min(2, Math.floor(t * 3));
  const part = t * 3 - pull;
  const eased = part * part * (3 - 2 * part);
  return (pull + eased + Math.sin(Math.PI * Math.max(0, part - 0.62) * 2.6) * 0.035 * (pull < 2 ? 1 : 0)) / 3;
}
// Carries a rolled up scroll through the air to where it belongs, over whatever lies in between.
async function carry(scroll, to, ms) {
  const from = scroll.place;
  sound.grip();
  await animate(ms, (t) => {
    const swing = Math.sin(t * Math.PI);
    scroll.put(from.map((one, i) => one + (to[i] - one) * t + (i === 2 ? swing * 0.07 : 0)));
    scroll.group.position.y = Math.min(1, swing * 1.5) * 0.34;
  });
  scroll.put(to);
  scroll.group.position.y = 0;
  sound.tap();
}
// One scroll is put away before the next is fetched, so there is never more than one in the scribe's hands.
async function swap(away, next) {
  const [old, fresh] = [scrolls[away], scrolls[next]];
  const [home, beside] = [away, next].map(placeOf).map(([x, y, turn = 0]) => [x, y, turn]);
  const straight = (t) => t;
  await Promise.all([left.go(rolling(away, -1), 340, 0.1), right.go(rolling(away, 1), 340, 0.1)]);
  sound.rustle(0.6, 2);
  await animate(620, (t) => old.open(1 - t));
  left.go(resting(-1), 520, 0.1);
  await carry(old, home, 520);
  await right.go(rolling(next, 1), 300, 0.16);
  const coming = carry(fresh, beside, 520);
  await rest(230);
  left.go(pinning(next), 420, 0.1);
  await coming;
  await rest(60);
  sound.rustle(0.8, 3);
  // Once it lies open far enough, it stays where it is by itself.
  rest(480).then(() => left.go(resting(-1), 620, 0.12));
  await animate(820, (t) => fresh.open(inPulls(t)), straight);
}
async function arrange(ms = 2200) {
  busy = true;
  if (heapOf !== null) {
    heapDone();
    write(CITIES_SCROLL);
  }
  $("back").hidden = open === null;
  $("done").hidden = $("egypt").hidden = open !== null;
  $("ask").hidden = open === null;
  const [seat, seatTo] = [scribe.seat.clone(), seatFor()];
  const [tools, toolsTo] = [office.tools.position.clone(), toolsFor()];
  const moving = scrolls.flatMap((scroll, index) => {
    const [x, y, turn = 0] = placeOf(index);
    const [from, to, share] = [scroll.place, [x, y, turn], scroll.share];
    const goal = open === null || index === open || index === CITIES_SCROLL ? 1 : 0;
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return far || share !== goal ? [{ scroll, index, from, to, share, goal, far }] : [];
  });
  const [away, next] = [moving.find(({ goal }) => !goal), moving.find(({ goal }) => goal)];
  if (moving.length === 2 && away?.share === 1 && next?.share === 0) {
    await swap(away.index, next.index);
    right.go(resting(1), 600, 0.12);
    done();
    return;
  }
  // The left hand takes whatever ends up furthest to the left, so the arms never cross. When you lean in, the right hand
  // clears away the scroll that has to pass over the open one.
  const near = ({ index }) => Math.abs(scrolls[index].group.position.x - seatTo.x);
  const ends = (a, b) => a.to[0] - b.to[0];
  const leaving = moving.filter(({ goal }) => !goal).sort((a, b) => a.from[0] - b.from[0]);
  const staying = moving
    .filter(({ goal }) => goal)
    .sort((a, b) => (narrow ? b.far - a.far : near(a) - near(b)));
  const cities = staying.find(({ index }) => index === CITIES_SCROLL);
  const [first, second] = !leaving.length
    ? staying.slice(0, 2).sort(ends)
    : cities
      ? [cities, leaving[0]]
      : [[...leaving].sort((a, b) => b.far - a.far)[0], staying[0] ?? leaving[0]].sort(
          (a, b) => a.from[0] - b.from[0],
        );
  if (first) {
    left.go(rolling(first.index, -1), 420, 0.12);
  }
  if (second) {
    right.go(rolling(second.index, 1), 420, 0.12);
  }
  const looking = Promise.all([
    flyTo(view(), ms * 0.8),
    animate(ms * 0.8, (t) => {
      scribe.seat.lerpVectors(seat, seatTo, t);
      office.tools.position.lerpVectors(tools, toolsTo, t);
    }),
  ]);
  await rest(360);
  sound.rustle(ms / 1000, 3);
  await Promise.all([
    looking,
    ...moving.map(({ scroll, from, to, share, goal, far }) =>
      animate(
        ms,
        (t) => {
          // One that comes to you unrolls once it's there, and one that leaves rolls up before it goes anywhere.
          const half = (start, long) => Math.min(1, Math.max(0, (t - start) / long));
          const opens = goal > share;
          const slid = smooth(opens ? half(0, 0.45) : leaving.length ? half(0.48, 0.52) : half(0, 0.6));
          const rolled = opens ? inPulls(half(0.45, 0.55)) : smooth(half(0, 0.46));
          scroll.put(from.map((one, i) => one + (to[i] - one) * slid));
          // Rolled up it is carried over the others. One that lies open is only pulled across the floor.
          const swing = Math.min(1, Math.sin(slid * Math.PI) * 1.5);
          scroll.group.position.y = far ? swing * (share && goal ? 0.05 : 0.34) : 0;
          scroll.open(share + (goal - share) * rolled);
        },
        (t) => t,
      ),
    ),
  ]);
  letGo();
  done();
}
// Whatever you touched meanwhile happens now.
function done() {
  writing = busy = hurry = false;
  while (waiting.length && !busy) {
    waiting.shift()();
  }
  hurry = waiting.length > 0;
}
async function workOn(part) {
  open = part;
  hint();
  await arrange();
  somebodyComes(5000);
}
async function stepBack() {
  if (open === null) {
    return;
  }
  asking = false;
  if (visitor) {
    visitorLeaves(0);
  }
  if (held !== null) {
    putDown();
  }
  open = null;
  hint();
  await arrange();
}
function hint() {
  if (open === null) {
    say("Touch a scroll to go through it, or put your seal on all of it.");
  } else if (held === null) {
    say("Touch a seal, and then the work for those people.");
  } else {
    say(
      state.jobs[held] === null
        ? `Touch the work you want for the ${groupName(held)}.`
        : `Touch other work for the ${groupName(held)}, or their empty place to send them home.`,
    );
  }
}
let picking = Promise.resolve();
async function fetchSeal(crew) {
  await letDown();
  if (held !== crew) {
    return;
  }
  // The hand comes over it, closes round it, and only then lifts it.
  await left.go(taking(crew, 0.13), 520, 0.14);
  await left.go(taking(crew), 210);
  sound.grip();
  await rest(110);
  if (held === crew) {
    inHand = crew;
    await left.go(holding, 640, 0.2);
  }
}
async function letDown() {
  if (inHand !== null) {
    const crew = inHand;
    await left.go(taking(crew), 560, 0.2);
    sound.tap();
    inHand = null;
    await left.go(taking(crew, 0.13), 200);
  }
}
function pickUp(crew) {
  const city = cityOf(crew);
  const before = held;
  if (city !== heapOf) {
    harvestBefore = harvestOf(city, before);
  }
  held = crew;
  picking = picking.then(() => fetchSeal(crew));
  growHeap(city);
  writeAll();
  hint();
}
function putDown() {
  const city = cityOf(held);
  held = null;
  picking = picking.then(letDown).then(() => held === null && left.go(resting(-1), 480, 0.1));
  growHeap(city);
  writeAll();
  hint();
}

// ---------- the brush ----------
async function carryPen(point, ms) {
  await right.go(() => writingAt(point), ms, 0.12);
}
const writingAt = (nib) => ({ point: overNib(nib), yaw: 0.62, pitch: 0.06, roll: -0.62, pose: POSES.pen });
function holdPen(point, lift = 0) {
  const goal = writingAt(point.clone().setY(point.y + lift));
  right.count++;
  right.goal = () => goal;
  right.settled = true;
  dirty = true;
}
const penAt = (patch, x, y) => patch.scroll.spot(x, y, 0.012);
const putAway = () => right.go(resting(1), 420, 0.12);

// The brush is dipped in the ink first, and wiped on the edge.
async function dip() {
  const ink = office.tools.position.clone().add(new THREE.Vector3(narrow ? -0.24 : -0.36, 0.05, 0.02));
  await carryPen(ink.clone().setY(0.16), 460);
  for (const [aside, ms] of [
    [0, 150],
    [0.05, 130],
    [0.09, 130],
  ]) {
    await right.go(
      () => writingAt(ink.clone().add(new THREE.Vector3(aside, aside ? 0.012 : 0, 0))),
      ms,
      aside ? 0.035 : 0,
    );
    sound.scratch(true);
  }
  sound.scratch(false);
}
async function inkStrokes(patch, strokes, thick, colour, speed) {
  await carryPen(penAt(patch, ...strokes[0][0]), 420);
  let budget = 0;
  let last = performance.now();
  for (const [count, stroke] of strokes.entries()) {
    budget -= 10 * speed;
    for (let i = 1; i < Math.max(2, stroke.length); i++) {
      const [from, to] = [stroke[i - 1], stroke[i] || stroke[0]];
      while (budget <= 0 && !hurry) {
        patch.texture.needsUpdate = dirty = true;
        await frame();
        const now = performance.now();
        budget += Math.min(50, now - last) * speed;
        last = now;
        holdPen(penAt(patch, from[0], from[1]), i === 1 ? 0.02 : 0);
        sound.scratch(i > 1);
      }
      budget -= Math.hypot(to[0] - from[0], to[1] - from[1]);
      dab(patch.ctx, from, to, thick, colour, wetness(count));
    }
  }
  patch.texture.needsUpdate = dirty = true;
  sound.scratch(false);
}
async function inkWords(patch, text, [x0, y, size, room], colour, align = "left") {
  const wide = Math.min(room, widthOf(text, size));
  const x = align === "center" ? x0 - wide / 2 : x0;
  await carryPen(penAt(patch, x, y), 260);
  await animate(
    wide * 5.2,
    (t) => {
      const { ctx } = patch;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 2, y - size, wide * t + 3, size * 1.4);
      ctx.clip();
      ctx.clearRect(x - 2, y - size * 0.86, room + 8, size * 1.24);
      words(ctx, text, x, y, size, colour, { room });
      ctx.restore();
      patch.texture.needsUpdate = true;
      holdPen(penAt(patch, x + wide * t, y - size * 0.25 + Math.sin(wide * t * 0.8) * size * 0.25));
      sound.scratch(true);
    },
    (t) => t,
  );
  sound.scratch(false);
}

// ---------- giving an order ----------
// The seal is put down gently, and then the thumb leans on it, slowly and firmly.
async function press(spot, crew) {
  const over = (above) => () => {
    const point = spot().add(new THREE.Vector3(0, above, 0));
    return { point, yaw: yawTo(point, -1), pose: POSES.seal };
  };
  const softly = (t) => 1 - (1 - t) ** 3;
  await left.go(over(0.2), 700, 0.14);
  await left.go(over(0.02), 520, 0, softly);
  sound.set();
  pressed = { crew, spot };
  inHand = null;
  const thumb = (above) => () => {
    const point = spot().add(new THREE.Vector3(0.01, above, 0.01));
    return { point, yaw: yawTo(point, -1) - 0.25, pitch: -0.12, pose: POSES.thumb, by: "thumb" };
  };
  await left.go(thumb(0.1), 380);
  await left.go(thumb(0.036), 240, 0, softly);
  sound.lean();
  await animate(620, (t) => {
    const lean = Math.sin(t * Math.PI);
    pressed.deep = lean * 0.011;
    left.goal = () => ({ ...thumb(0.036 - 0.011 * lean)(), pitch: -0.12 - 0.07 * lean });
  });
  left.goal = thumb(0.036);
}
function placeAmong(crew, job) {
  const was = state.jobs[crew];
  state.jobs[crew] = job;
  const at = crewsAt(job).indexOf(crew);
  state.jobs[crew] = was;
  return at;
}
async function giveOrder(crew, job) {
  const was = state.jobs[crew];
  if (job === was) {
    say(`The ${groupName(crew)} are ${job === null ? "at home already" : "doing that now"}.`);
    return;
  }
  if (job !== null && cannotGo(crew, job)) {
    say(`${cannotGo(crew, job)}.`);
    return;
  }
  if (job !== null && !canFeed(crew, job)) {
    say("There isn’t enough grain to feed them there. Bring somebody home first.");
    return;
  }
  writing = busy = true;
  const [city, cities] = [cityOf(crew), scrolls[CITIES_SCROLL]];
  const grain = harvestOf(city);
  await picking;
  const place = job === null ? null : jobSpot(job, placeAmong(crew, job));
  await press(
    () => (place ? scrolls[open].spot(...place, 0.024) : cities.spot(...homeSpot(crew), 0.024)),
    crew,
  );
  // The old order and the heap go onto patches, and the rest of the sheets are written again under them.
  const { order, result } = patches;
  drawOrder(order.lay(cities, orderBox(crew)), crew, was);
  state.jobs[crew] = job;
  state.yours.add(crew);
  delete state.claims[was];
  delete state.claims[job];
  const helpers = leftWithoutExperts();
  for (const one of helpers) {
    const from = sealPlace(one);
    state.jobs[one] = null;
    sliding.add(one);
    animate(500, (t) => {
      seals[one].position.lerpVectors(from, sealPlace(one), t).y += Math.sin(t * Math.PI) * 0.3;
    }).then(() => sliding.delete(one));
  }
  pressed = null;
  await left.go(() => ({ ...taking(crew, 0.16)(), yaw: left.now.yaw, by: "thumb", pose: POSES.thumb }), 340);
  held = null;
  write(CITIES_SCROLL, { writing: crew });
  PARTS.forEach((_, part) => write(part, { writing: job }));
  left.go(resting(-1), 760, 0.16);
  const goal = harvestOf(city);
  const shrinking = growHeap(city);
  tell(crew, job, goal - grain, helpers);
  await dip();
  if (job !== null) {
    result.lay(scrolls[open], redBox(job));
    for (const { text, at } of redInk(job)) {
      await inkWords(result, text, at, RED);
    }
  }
  // What stood at their place is struck out, and what they do now is written there.
  const old = orderInk(crew, was);
  if (old.text) {
    const wide = Math.min(old.at[3], widthOf(old.text, old.at[2])) / 2 + 2;
    const y = old.at[1] - old.at[2] * 0.25;
    const line = Array.from({ length: 12 }, (_, i) => [
      old.at[0] - wide + (2 * wide * i) / 11,
      y + Math.sin(i) * 0.6,
      0,
    ]);
    await inkStrokes(order, [line], 1.9, RED, 0.25);
    await rest(260);
  }
  order.clear();
  const ink = orderInk(crew, job);
  if (ink.signs) {
    await inkStrokes(order, ink.signs, 1, BLACK, 0.16);
  }
  if (ink.text) {
    await inkWords(order, ink.text, ink.at, ink.colour, "center");
  }
  await shrinking;
  heapOf = null;
  writeAll();
  await frame();
  Object.values(patches).forEach(({ mesh }) => (mesh.visible = false));
  dirty = true;
  putAway();
  done();
  somebodyComes();
}
function tell(crew, job, change, helpers) {
  const what =
    job === null
      ? `The ${groupName(crew)} are going home`
      : `The ${groupName(crew)}: ${JOBS[job].toLowerCase()}`;
  const sacks = (hundreds) => `${hundreds === 1 ? "a" : hundreds} hundred sacks`;
  const grain =
    change < 0
      ? `The harvest loses ${sacks(-change)}.`
      : change > 0
        ? `The harvest gains ${sacks(change)}.`
        : "The harvest stays the same.";
  const lost = helpers.length
    ? ` With nobody to lead them, ${helpers.map((one) => `the ${groupName(one)}`).join(" and ")} went home too.`
    : "";
  say(`${what}. ${grain}${lost}`);
}

// ---------- somebody from court ----------
let visitor = null;
let asking = false; // you're going through the plan with your vizier
let cameIn = Math.random() < 0.35; // at most one of them each season, and often nobody
let visits = 0;
async function somebodyComes(wait = 1600) {
  await rest(wait);
  if (cameIn || visitor || asking || busy || held !== null || open === null || sealed) {
    return;
  }
  visitor = whoComesIn();
  if (!visitor) {
    return;
  }
  cameIn = true;
  visits++;
  showVisitor(visitor.text, "calm");
  $("yes").textContent = visitor.job === null ? "Bring them home" : "Send them";
  $("no").textContent = visitor.job === null ? "Leave them there" : "Not this season";
  $("visitor").querySelector("div").hidden = false;
}
// In the evening it's somebody from your own family, now and then.
async function atHome() {
  state.wish = null;
  await rest(1400);
  const one = sealed && !busy && Math.random() < 0.75 && whoAsksAtHome();
  if (one) {
    visitor = one;
    visits++;
    showVisitor(one.text, "calm");
    $("yes").textContent = "I’ll see to it";
    $("no").textContent = "Not this time";
    $("visitor").querySelector("div").hidden = false;
  }
}
// ---------- your vizier ----------
function vizierSays(text) {
  visits++;
  visitor = { face: VIZIER_FACE };
  showVisitor(text, "calm");
  $("visitor").querySelector("div").hidden = true;
  $("talk").hidden = !asking;
}
function newPlan() {
  writePlan();
  writeAll();
  vizierSays(greeting());
}
function askAway(on) {
  if (on === asking) {
    return;
  }
  if (on && held !== null) {
    putDown();
  }
  asking = on;
  $("ask").hidden = on;
  if (on) {
    vizierSays(invites);
    say("Touch a seal, a city or any work, and ask why.");
  } else {
    visitorLeaves(0);
    hint();
  }
}
// What you'd like to see in your Egypt one day.
function tellWishes() {
  vizierSays("Tell me what you’d like to see, my lord, and I’ll plan for it.");
  $("talk").hidden = true;
  $("wants").hidden = false;
}
goals.forEach((want, which) => {
  const button = document.createElement("button");
  button.textContent = want;
  button.onclick = () => {
    if (!busy) {
      heapDone();
      const answer = setGoal(which);
      writeAll();
      vizierSays(answer);
    }
  };
  $("wants").append(button);
});
$("want").onclick = tellWishes;
// What you touched, for the vizier to explain.
function askAbout(hit) {
  if (hit.index !== CITIES_SCROLL) {
    const crew = sealAt(hit);
    const where = jobAt(hit.index, hit.y);
    return crew !== undefined ? { crew } : where !== null ? { where } : null;
  }
  const row = rowAt(hit.x, hit.y);
  return row ? (row.crew === null ? { city: row.city } : { crew: row.crew }) : hit.y > 100 ? {} : null;
}
function showVisitor(text, mood) {
  $("visitor").querySelector("p").textContent = text;
  $("visitor").querySelector("img").src = `face-${visitor.face}-${mood}.webp`;
  $("talk").hidden = $("wants").hidden = true;
  $("visitor").classList.remove("leaves");
  $("visitor").hidden = false;
}
async function visitorLeaves(wait) {
  const visit = visits;
  visitor = null;
  await rest(wait);
  if (visit !== visits) {
    return;
  }
  $("visitor").classList.add("leaves");
  await rest(600);
  if (visit === visits) {
    $("visitor").hidden = true;
  }
}
async function answer(yes) {
  if (!visitor?.answers || busy) {
    return;
  }
  const { answers, crew, job, who, home } = visitor;
  showVisitor(answers[yes ? "yes" : "no"], yes ? "pleased" : "calm");
  $("visitor").querySelector("div").hidden = true;
  visitorLeaves(home ? 4200 : 3200);
  if (home) {
    state.wish = yes ? { who, job } : null;
    return;
  }
  if (!yes) {
    return;
  }
  await rest(900);
  if (busy || held !== null) {
    return;
  }
  const part = PART_OF[job ?? state.jobs[crew]];
  if (part !== undefined && open !== part) {
    await workOn((last = part));
  }
  if (!busy && held === null && (job === null || !cannotGo(crew, job))) {
    pickUp(crew);
    await picking;
    if (held === crew && !busy) {
      giveOrder(crew, job);
    }
  }
}
$("yes").onclick = () => answer(true);
$("no").onclick = () => answer(false);
$("ask").onclick = () => askAway(true);
$("enough").onclick = () => askAway(false);

// ---------- closing the season ----------
async function rollAll(share) {
  sound.rustle(1.6, 3);
  left.go(rolling(0, -1), 420, 0.1);
  right.go(rolling(2, 1), 420, 0.1);
  await Promise.all(
    scrolls.map((scroll, index) => {
      const from = scroll.share;
      return rest(((index + 1) % scrolls.length) * 90).then(() =>
        animate(
          1300,
          (t) => scroll.open(from + (share - from) * inPulls(t)),
          (t) => t,
        ),
      );
    }),
  );
}
async function sealAll() {
  busy = true;
  heapDone();
  writeAll();
  $("done").hidden = $("egypt").hidden = true;
  say("");
  await rollAll(0);
  letGo();
  for (const [index, lump] of lumps.entries()) {
    const { group } = scrolls[index];
    lump.position.set(group.position.x, 0.16, group.position.z + 0.04);
    lump.visible = true;
    rest(index * 80).then(() => sound.thud());
  }
  await animate(300, (t) => lumps.forEach((lump) => lump.scale.setScalar(1.5 - 0.5 * t)));
  sealed = true;
  busy = false;
  say("The orders are on their way. Touch the floor for the next season.");
  atHome();
}
async function nextOne() {
  const jump = state.time === 0;
  busy = true;
  sealed = false;
  cameIn = Math.random() < 0.35;
  nextSeason();
  goalMovesOn();
  writePlan();
  lumps.forEach((lump) => (lump.visible = false));
  paintSeals();
  writeAll();
  await rollAll(1);
  letGo();
  $("done").hidden = $("egypt").hidden = false;
  dirty = true;
  busy = false;
  const learned = newGuilds()
    .filter((crew) => guildOf(crew) === "boatmen") // the one whose own work is new
    .map((crew) => `${guildName(crew)} in ${nameOf(crew)}`);
  say(
    jump
      ? `Two years on, there are ${learned[0]}, and no builders in Memphis.`
      : "A new season, and your vizier has written it out again.",
  );
  vizierSays(greeting());
}

// ---------- touching ----------
const ray = new THREE.Raycaster();
function touched(event) {
  ray.setFromCamera(
    new THREE.Vector2((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2),
    camera,
  );
  const [hit] = ray.intersectObjects(scrolls.flatMap(({ sheet, rolls }) => [sheet, ...rolls]));
  if (!hit) {
    return null;
  }
  const index = scrolls.findIndex(({ group }) => group === hit.object.parent);
  const [x, y] = scrolls[index].under(hit.point);
  return { index, x, y };
}
// The group whose seal lies there on a scroll of work.
function sealAt({ index, x, y }) {
  const job = jobAt(index, y);
  return job === null
    ? undefined
    : crewsAt(job).find((_, at) => {
        const [left, top, size] = clayBox(job, at);
        return x > left && x < left + size && y > top - 6 && y < top + size + 6;
      });
}
let last = 0; // the work you were on before you stepped back
function tap(event) {
  // You go on working, so whoever came in goes away again.
  if (visitor && !asking) {
    visitorLeaves(0);
  }
  if (busy) {
    if (scribe && (writing || !sealed)) {
      waiting.push(() => tap(event));
      hurry = true;
    }
    return;
  }
  if (sealed) {
    nextOne();
    return;
  }
  const hit = touched(event);
  if (open === null) {
    if (hit) {
      last = hit.index === CITIES_SCROLL ? last : hit.index;
      workOn(last);
    }
  } else if (asking) {
    const about = hit && askAbout(hit);
    if (hit && hit.index !== CITIES_SCROLL && hit.index !== open) {
      last = hit.index;
      workOn(last);
    } else if (about) {
      vizierSays(explain(about));
    }
  } else if (!hit) {
    if (held !== null) {
      putDown();
    }
  } else if (hit.index === CITIES_SCROLL) {
    const row = rowAt(hit.x, hit.y);
    const home = held !== null && state.jobs[held] !== null && row?.city === cityOf(held);
    if (row?.crew != null && row.crew !== held) {
      pickUp(row.crew);
    } else if (home) {
      giveOrder(held, null);
    } else if (held !== null) {
      putDown();
    }
  } else if (hit.index !== open) {
    last = hit.index;
    workOn(last);
  } else {
    const job = jobAt(open, hit.y);
    if (job === null) {
      return;
    }
    if (held !== null) {
      giveOrder(held, job);
      return;
    }
    const crew = sealAt(hit);
    if (crew === undefined) {
      say("First touch the seal of the people you want to send.");
    } else {
      pickUp(crew);
    }
  }
}
let start = null;
$("room").addEventListener("pointerdown", (event) => (start = event));
$("room").addEventListener("pointerup", (event) => {
  if (start && Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) < 14) {
    tap(event);
  }
  start = null;
});
$("room").addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse") {
    const hit = !busy && !sealed && touched(event);
    $("room").style.cursor = hit ? "pointer" : "";
    const crew = !hit ? null : hit.index === CITIES_SCROLL ? rowAt(hit.x, hit.y)?.crew : sealAt(hit);
    if (crew != null || pointed) {
      pointed = crew == null ? null : { crew, x: event.clientX, y: event.clientY };
      dirty = true;
    }
  }
});
let wheel = 0;
$("room").addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const now = performance.now();
    if (busy || sealed || now - wheel < 500 || Math.abs(event.deltaY) < 6) {
      return;
    }
    wheel = now;
    if (event.deltaY > 0 && open !== null) {
      stepBack();
    } else if (event.deltaY < 0 && open === null) {
      const hit = touched(event);
      last = hit && hit.index !== CITIES_SCROLL ? hit.index : last;
      workOn(last);
    }
  },
  { passive: false },
);
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("key").hidden) {
    openKey(false);
    return;
  }
  if (busy || open === null) {
    return;
  }
  if (event.key === "Escape") {
    held === null ? stepBack() : putDown();
  } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    last = (open + (event.key === "ArrowRight" ? 1 : 3)) % 4;
    workOn(last);
  }
});
$("back").onclick = () => {
  if (busy) {
    waiting.push(stepBack);
    hurry = true;
  } else {
    stepBack();
  }
};
// The key: a seal of each trade that there is now, and one of each city.
function openKey(show) {
  $("key").hidden = !show;
  $("keyopen").setAttribute("aria-expanded", show);
  if (!show) {
    return;
  }
  const line = (crew, name, file = sealFile(crew)) => `<li><img src="${file}" alt="">${name}</li>`;
  const all = CREW_CITIES.map((_, crew) => crew);
  const first = (nameFor) =>
    all.filter((crew, i) => all.findIndex((one) => nameFor(one) === nameFor(crew)) === i);
  const big = (text) => text[0].toUpperCase() + text.slice(1);
  const trades = first(guildName).sort((a, b) => !!guildOf(a) - !!guildOf(b));
  const cities = first(cityOf).sort((a, b) => cityOf(a) - cityOf(b));
  $("key").innerHTML =
    `<p>Each seal is 200 people. Its colour and its lower sign are their trade, and the small sign above is their city.</p><div><ul>${trades
      .map((crew) => line(crew, big(guildName(crew))))
      .join("")}</ul><ul>${cities
      .map((crew) => line(crew, nameOf(crew), `seal-${nameOf(crew).toLowerCase()}-farmers.webp`))
      .join("")}</ul></div>`;
}
$("keyopen").onclick = () => openKey(true);
$("key").onclick = () => openKey(false);
$("done").onclick = () => {
  if (!busy) {
    if (visitor) {
      visitorLeaves(0);
    }
    sealAll();
  }
};
$("egypt").onclick = () => {
  if (!busy) {
    heapDone();
    nextEgypt();
    Object.assign(state, { year: 3, season: 1 });
    state.yours.clear();
    state.wish = state.goal = null;
    newCourt();
    cameIn = Math.random() < 0.35;
    newPlan();
    say("Another game, another Egypt. Look at the grain.");
  }
};

// ---------- start ----------
const faces = {}; // a seal shows its city, and its guild once there is one
function paintSeals() {
  seals.forEach((seal, crew) => {
    const file = sealFile(crew);
    seal.material[1].map = faces[file] ||= asTexture(file);
  });
}
function layScrolls() {
  scrolls.splice(0).forEach((scroll) => scroll.drop());
  setPage(narrow);
  sharp = narrow ? 2.8 : 2;
  for (let index = 0; index <= CITIES_SCROLL; index++) {
    const scroll = new Scroll(sizeOf(index), index);
    scroll.put(placeOf(index));
    scroll.open(sealed || !(open === null || index === open || index === CITIES_SCROLL) ? 0 : 1);
    scrolls.push(scroll);
    scene.add(scroll.group);
  }
  for (const name of ["order", "heap", "result"]) {
    patches[name]?.mesh.removeFromParent();
    patches[name] = new Patch(sharp);
    scene.add(patches[name].mesh);
  }
  seals.forEach((seal) => seal.scale.setScalar(page.seals[3]));
  // [left, top, wide, deep] of the floor that the scrolls cover.
  const covered = narrow ? [-90, -90, 900, 1530] : [-190, -60, 2670, 960];
  office.lay(
    covered.map((one) => one / UNIT),
    sitsAt(),
    narrow ? 0.62 : 0.95,
  );
  office.tools.position.copy(toolsFor());
  writeAll();
}
function fit() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  const tall = innerWidth < innerHeight * 0.95;
  if (tall !== narrow && !(busy && narrow !== null)) {
    narrow = tall;
    layScrolls();
  }
  scribe.seat.copy(seatFor());
  Object.assign(eye, view());
  look(eye);
  dirty = true;
}
const loadPicture = async (file) => {
  const picture = new Image();
  picture.src = file;
  await picture.decode();
  pictures[file] = picture;
};
const asTexture = (file, repeat) => {
  const texture = new THREE.Texture(pictures[file]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  texture.needsUpdate = true;
  return texture;
};
(async () => {
  const files = [0, 1].flatMap((time) => {
    state.time = time;
    return CREW_CITIES.flatMap((_, crew) => sealFile(crew));
  });
  state.time = 0;
  await Promise.all([
    ...[
      ...new Set([
        ...files,
        ...courtFaces,
        ...familyFaces,
        "papyrus.webp",
        "floor.webp",
        "palette.webp",
        "closing.webp",
      ]),
    ].map(loadPicture),
    document.fonts.load("20px Hand"),
    document.fonts.load("20px Coil", "𓍢"),
    Scribe.make().then((one) => (scribe = one)),
  ]);
  scene.add(scribe.group, brush);
  left = new Reach(scribe.hands.left, animate);
  right = new Reach(scribe.hands.right, animate);
  left.goal = resting(-1);
  right.goal = resting(1);
  office = new Office({
    stone: asTexture("floor.webp", [1, 1]),
    shine: new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture,
    paper: asTexture("papyrus.webp", [1, 0.2]),
    palette: asTexture("palette.webp"),
  });
  scene.add(office.group);
  lamp.position.x += 3;
  lamp.target.position.set(3, 0, 1);
  scene.add(lamp.target);
  setPaper(asTexture("papyrus.webp", [1, 0.2]));
  const closing = asTexture("closing.webp");
  for (let index = 0; index <= CITIES_SCROLL; index++) {
    const lump = new THREE.Sprite(new THREE.SpriteMaterial({ map: closing, depthTest: false }));
    lump.center.set(0.5, 0.62);
    lump.scale.set(0.14, 0.37, 1);
    const holder = new THREE.Group();
    holder.add(lump);
    holder.visible = false;
    lumps.push(holder);
    scene.add(holder);
  }
  const disc = new THREE.CylinderGeometry(0.076, 0.08, 0.036, 40);
  CREW_CITIES.forEach((_, crew) => {
    const side = new THREE.MeshStandardMaterial({ color: "#5f7f86", roughness: 0.45 });
    const top = new THREE.MeshStandardMaterial({ roughness: 0.4 });
    const seal = new THREE.Mesh(disc, [side, top, side]);
    seal.rotation.y = Math.PI / 2;
    seal.castShadow = true;
    seals.push(seal);
    scene.add(seal);
  });
  paintSeals();
  fit();
  addEventListener("resize", fit);
  hint();
  newPlan();
  busy = false;
  requestAnimationFrame(loop);
  await frame();
  await frame();
  document.body.classList.add("ready");
})();
