// The office where the season's orders are written. You stand behind the scribe. Five scrolls lie on the table: one for the cities, and
// one for each kind of work. You work on two at once, the cities and the orders you're giving, while the other three lie rolled up
// within reach. Before you seal the season you step back and look at all five.
/* global CREW_CITIES */
import * as THREE from "three";
import { BLACK, dab, JOBS, PARTS, RED, wetness, widthOf, words } from "./ink.js";
import { Office } from "./office.js";
import { makeBrush, NIB, overNib, Reach } from "./reach.js";
import { POSES, Scribe } from "./scribe.js";
import { Patch, Scroll, setPaper } from "./scroll.js";
import {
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
} from "./season.js";
import {
  CITIES_SCROLL,
  clayBox,
  crewAt,
  drawCities,
  drawCityHeap,
  drawLabel,
  drawOrder,
  drawWork,
  heapBox,
  jobAt,
  onGrain,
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
function placeOf(index) {
  if (index === CITIES_SCROLL) {
    return [0, 0];
  }
  if (open === null) {
    return narrow
      ? [
          [231, 0],
          [472, 0],
          [0, 690],
          [241, 690],
        ][index]
      : [552 + index * 462, 0];
  }
  const [working, [x, y], dx, dy] = besideCities();
  if (index === open) {
    return working;
  }
  return narrow ? [x + (index % 2) * dx, y + Math.floor(index / 2) * dy] : [x, y + index * dy];
}
function view() {
  const [left, top, wide, tall] =
    open === null
      ? narrow
        ? [-6, -24, 712, 1366]
        : [-12, -24, 2392, 782]
      : narrow
        ? [-7, -24, 470, 800]
        : [-12, -24, 1474, 782];
  const high = innerHeight;
  const pads = narrow
    ? [4, 6, open === null ? 62 : 58]
    : open === null
      ? [14, high * 0.17, high * 0.24]
      : [14, 34, 58];
  return seeing(
    [left / UNIT, top / UNIT, wide / UNIT, tall / UNIT],
    narrow ? 1.42 : open === null ? 1.02 : 1.3,
    pads,
  );
}
// The seal of a group lies by its city while they're at home, and otherwise at their work. The scribe can have one in hand.
let inHand = null;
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
const sliding = new Set();
function settle() {
  if (!scribe) {
    return;
  }
  left.follow();
  right.follow();
  seals.forEach((seal, crew) => {
    if (crew === inHand) {
      seal.position.copy(left.pinch).y -= 0.02;
      seal.visible = true;
    } else if (!sliding.has(crew)) {
      seal.position.copy(sealPlace(crew));
      seal.visible = !isHidden(crew);
    }
  });
  brush.position.copy(right.pinch).sub(overNib(new THREE.Vector3()));
  scribe.sit();
}
function write(index, more = {}) {
  scrolls[index].draw(
    sharp,
    pictures["papyrus.webp"],
    (ctx) =>
      index === CITIES_SCROLL ? drawCities(ctx, { held, ...more }) : drawWork(ctx, index, { held, ...more }),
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
const seatFor = () => {
  const [wide, deep] = narrow
    ? open === null
      ? [700, 1400]
      : [460, 1400]
    : open === null
      ? [2360, 880]
      : [1450, 880];
  return at(wide / 2, deep, open === null ? -1.4 : -0.9).add(
    new THREE.Vector3(0, 0, open === null ? 1.2 : 1.7),
  );
};
// The palette and the water lie by the hand that writes.
const toolsFor = () =>
  narrow ? (open === null ? at(585, 1130) : at(340, 890)) : open === null ? at(1640, 810) : at(1230, 715);
// An arm comes from its shoulder, so a hand that reaches far across turns with it.
const yawTo = (point, side) =>
  -Math.atan2(point.x - (scribe.seat.x + side * 0.65), scribe.seat.z - point.z) * 0.75;
const resting = (side) => () => {
  const middle = scribe.seat.x * UNIT;
  const point = narrow
    ? at(middle + side * 150, open === null ? 1330 : 850, 0.02)
    : at(middle + side * (open === null ? 210 : 400), open === null ? 800 : 778, 0.02);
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
    return { point, yaw: yawTo(point, -1), pose: POSES.seal };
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
const letGo = () =>
  Promise.all([left.go(inHand === null ? resting(-1) : holding, 380, 0.12), right.go(resting(1), 380, 0.12)]);

// ---------- moving round the table ----------
// Everything goes to where it belongs now: the scrolls slide and roll in the scribe's hands, and you lean in or step back.
async function arrange(ms = 900) {
  busy = true;
  $("back").hidden = open === null;
  $("done").hidden = $("egypt").hidden = open !== null;
  const [seat, seatTo] = [scribe.seat.clone(), seatFor()];
  const [tools, toolsTo] = [office.tools.position.clone(), toolsFor()];
  const moving = scrolls.flatMap((scroll, index) => {
    const [from, to, share] = [scroll.place, placeOf(index), scroll.share];
    const goal = open === null || index === open || index === CITIES_SCROLL ? 1 : 0;
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return far || share !== goal ? [{ scroll, index, from, to, share, goal, far }] : [];
  });
  // The hands take the one that opens and the one that closes, or the two nearest to them.
  const near = ({ index }) => Math.abs(scrolls[index].group.position.x - seatTo.x);
  const order = [...moving].sort((a, b) => (open === null ? 0 : b.goal - a.goal) || near(a) - near(b));
  if (order[0]) {
    left.go(rolling(order[0].index, -1), 200, 0.1);
  }
  if (order[1]) {
    right.go(rolling(order[1].index, 1), 200, 0.1);
  }
  const looking = Promise.all([
    flyTo(view(), ms + 150),
    animate(ms, (t) => {
      scribe.seat.lerpVectors(seat, seatTo, t);
      office.tools.position.lerpVectors(tools, toolsTo, t);
    }),
  ]);
  await rest(150);
  sound.rustle(ms / 1000);
  await Promise.all([
    looking,
    ...moving.map(({ scroll, from, to, share, goal, far }) =>
      animate(ms - 150, (t) => {
        // One that comes to you unrolls once it's there, and one that leaves rolls up first.
        const slid = goal > share ? Math.min(1, t * 1.8) : Math.max(0, t * 1.8 - 0.8);
        const rolled = goal > share ? Math.max(0, t * 1.8 - 0.8) : Math.min(1, t * 1.8);
        scroll.put([from[0] + (to[0] - from[0]) * slid, from[1] + (to[1] - from[1]) * slid]);
        scroll.group.position.y = far ? Math.sin(slid * Math.PI) * (goal ? 0.2 : 0.1) : 0;
        scroll.open(share + (goal - share) * rolled);
      }),
    ),
  ]);
  letGo();
  done();
}
// Whatever you touched meanwhile happens now.
function done() {
  writing = busy = hurry = false;
  while (waiting.length && !busy) {
    tap(waiting.shift());
  }
  hurry = waiting.length > 0;
}
async function workOn(part) {
  open = part;
  hint();
  await arrange();
}
async function stepBack() {
  if (held !== null) {
    putDown();
  }
  open = null;
  hint();
  await arrange();
}
function hint() {
  if (open === null) {
    say("Everybody carries on until you move them. Touch a scroll to work on it.");
  } else if (held === null) {
    say("Touch a seal, and then the work for those people.");
  } else {
    say(
      state.jobs[held] === null
        ? `Touch the work you want for the ${groupName(held)}.`
        : `Touch other work for the ${groupName(held)}, or their city’s grain to send them home.`,
    );
  }
}
let picking = Promise.resolve();
async function fetchSeal(crew) {
  await letDown();
  if (held !== crew) {
    return;
  }
  await left.go(taking(crew), 260, 0.14);
  if (held === crew) {
    inHand = crew;
    await left.go(holding, 300, 0.16);
  }
}
async function letDown() {
  if (inHand !== null) {
    await left.go(taking(inHand), 220, 0.14);
    sound.tap();
    inHand = null;
  }
}
function pickUp(crew) {
  held = crew;
  picking = picking.then(() => fetchSeal(crew));
  writeAll();
  hint();
}
function putDown() {
  held = null;
  picking = picking.then(letDown).then(() => held === null && left.go(resting(-1), 260, 0.08));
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

async function inkStrokes(patch, strokes, thick, colour, speed) {
  await carryPen(penAt(patch, ...strokes[0][0]), 260);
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
async function inkWords(patch, text, [x, y, size, room], colour) {
  const wide = Math.min(room, widthOf(text, size));
  await carryPen(penAt(patch, x, y), 130);
  await animate(
    wide * 3.4,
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
async function press(spot) {
  const over = (above) => () => {
    const point = spot().add(new THREE.Vector3(0, above, 0));
    return { point, yaw: yawTo(point, -1), pose: POSES.seal };
  };
  await left.go(over(0.3), 380, 0.12);
  await left.go(over(0.02), 110);
  sound.thud();
  await rest(110);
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
  writing = busy = true;
  const [city, cities] = [cityOf(crew), scrolls[CITIES_SCROLL]];
  const grain = harvestOf(city);
  await picking;
  const place = job === null ? null : jobSpot(job, placeAmong(crew, job));
  await press(() => (place ? scrolls[open].spot(...place, 0.024) : cities.spot(...homeSpot(crew), 0.024)));
  // The old order and the heap go onto patches, and the rest of the sheets are written again under them.
  const { order, heap, result } = patches;
  drawOrder(order.lay(cities, orderBox(page.order, crew)), crew, was);
  drawCityHeap(heap.lay(cities, heapBox(city)), city, grain);
  state.jobs[crew] = job;
  const helpers = leftWithoutExperts();
  for (const one of helpers) {
    const from = sealPlace(one);
    state.jobs[one] = null;
    sliding.add(one);
    animate(500, (t) => {
      seals[one].position.lerpVectors(from, sealPlace(one), t).y += Math.sin(t * Math.PI) * 0.3;
    }).then(() => sliding.delete(one));
  }
  inHand = held = null;
  write(CITIES_SCROLL, { writing: crew });
  PARTS.forEach((_, part) => write(part, { writing: job }));
  left.go(resting(-1), 420, 0.16);
  const goal = harvestOf(city);
  const shrinking = animate(1300, (t) => {
    heap.clear();
    drawCityHeap(heap.ctx, city, grain + (goal - grain) * t);
  });
  tell(crew, job, goal - grain, helpers);
  if (job !== null) {
    result.lay(scrolls[open], redBox(job));
    for (const { text, at } of redInk(job)) {
      await inkWords(result, text, at, RED);
    }
  }
  const old = orderInk(crew, was).at;
  const [x1, x2] = [old[0] - 2, old[0] + Math.min(old[3], widthOf(orderInk(crew, was).text, old[2])) + 2];
  const y = old[1] - old[2] * 0.25;
  await inkStrokes(
    order,
    [Array.from({ length: 12 }, (_, i) => [x1 + ((x2 - x1) * i) / 11, y + Math.sin(i) * 0.8, 0])],
    narrow ? 1.7 : 2.4,
    RED,
    0.5,
  );
  await rest(200);
  order.clear();
  const ink = orderInk(crew, job);
  if (ink.signs) {
    await inkStrokes(order, ink.signs, 1.25, BLACK, 0.6);
  }
  await inkWords(order, ink.text, ink.at, BLACK);
  await shrinking;
  writeAll();
  await frame();
  Object.values(patches).forEach(({ mesh }) => (mesh.visible = false));
  dirty = true;
  putAway();
  done();
}
function tell(crew, job, change, helpers) {
  const what =
    job === null
      ? `The ${groupName(crew)} are going home`
      : `The ${groupName(crew)}: ${JOBS[job].toLowerCase()}`;
  const grain =
    change < 0
      ? `The harvest loses ${-change} hundred sacks.`
      : change > 0
        ? `The harvest gains ${change} hundred sacks.`
        : "The harvest stays the same.";
  const lost = helpers.length
    ? ` With nobody to lead them, ${helpers.map((one) => `the ${groupName(one)}`).join(" and ")} went home too.`
    : "";
  say(`${what}. ${grain}${lost}`);
}

// ---------- closing the season ----------
async function rollAll(share) {
  sound.rustle(1);
  left.go(rolling(1, -1), 200, 0.1);
  right.go(rolling(2, 1), 200, 0.1);
  await Promise.all(
    scrolls.map((scroll, index) => {
      const from = scroll.share;
      return rest(((index + 1) % scrolls.length) * 90).then(() =>
        animate(700, (t) => scroll.open(from + (share - from) * t)),
      );
    }),
  );
}
async function sealAll() {
  busy = true;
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
  say("The orders are on their way. Touch the table for the next season.");
}
async function nextOne() {
  const jump = state.time === 0;
  busy = true;
  sealed = false;
  nextSeason();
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
      : "A new season. Everybody carries on with what they were doing.",
  );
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
  const spot = hit.point.clone().sub(scrolls[index].group.position);
  return { index, x: spot.x * UNIT + scrolls[index].wide / 2, y: spot.z * UNIT };
}
let last = 0; // the work you were on before you stepped back
function tap(event) {
  if (busy) {
    if (scribe && (writing || !sealed)) {
      waiting.push(event);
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
  } else if (!hit) {
    if (held !== null) {
      putDown();
    }
  } else if (hit.index === CITIES_SCROLL) {
    const crew = crewAt(hit.y);
    if (crew === null) {
      return;
    }
    if (crew !== held) {
      pickUp(crew);
    } else if (state.jobs[crew] !== null && onGrain(hit.x)) {
      giveOrder(crew, null);
    } else {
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
    const crew = crewsAt(job).find((_, at) => {
      const [x, y, size] = clayBox(job, at);
      return hit.x > x && hit.x < x + size && hit.y > y - 6 && hit.y < y + size + 6;
    });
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
    $("room").style.cursor = !busy && touched(event) ? "pointer" : "";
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
$("back").onclick = () => !busy && stepBack();
$("done").onclick = () => !busy && sealAll();
$("egypt").onclick = () => {
  if (!busy) {
    nextEgypt();
    writeAll();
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
    const scroll = new Scroll(sizeOf(index));
    scroll.shift = index;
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
  seals.forEach((seal) => seal.scale.setScalar(page.seal[2]));
  // [left, top, wide, deep] of the table.
  const tableAt = narrow ? [-90, -90, 900, 1530] : [-120, -110, 2620, 990];
  office.lay(
    tableAt.map((one) => one / UNIT),
    narrow,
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
        "papyrus.webp",
        "table.webp",
        "table-normal.webp",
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
  const bumps = asTexture("table-normal.webp");
  bumps.colorSpace = THREE.NoColorSpace;
  office = new Office({
    boards: asTexture("table.webp"),
    bumps,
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
  busy = false;
  requestAnimationFrame(loop);
  await frame();
  await frame();
  document.body.classList.add("ready");
})();
