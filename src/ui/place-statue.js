// Putting a statue exactly where the pharaoh wants it. The view comes down close over the city. The statue is dragged to its place
// with a finger or the mouse, and the ring round it turns it. It settles only on open ground, and near others it lines up with
// them. Everything next to it on the screen still moves the map.
import { DoubleSide, Mesh, MeshBasicMaterial, RingGeometry, SphereGeometry } from "three";
import { floorUnder } from "../art/city-floor.js";
import { waitForDaylight } from "../art/daylight.js";
import { drawAgain } from "../art/great-city.js";
import { lookOfPlaced } from "../art/land-marks.js";
import { landKinds } from "../art/land-models.js";
import { world } from "../art/stage.js";
import { sky } from "../center-stage/on-the-way.js";
import { byId, make, narrowScreen } from "../lib/dom.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { inLine, inTheWay, makeWayFor, meaningOf, roomOf, spotOfWork } from "../map/statue-ground.js";
import { view, viewGoal } from "../movement/camera.js";
import { groundAt, screenAt } from "../movement/picking.js";
import { cityForStatues } from "../rules/city-growth.js";
import { LONGEST_NAME } from "../rules/placed-statues.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { PLACING } from "../text/placed-statues.js";
import { noteChanges, rememberEgypt, showChanges } from "./center-stage.js";
import { cityStepsBack } from "./city-view.js";
import { refreshHud } from "./hud.js";
import { setBusy } from "./session.js";

const GOLD = "#f3c14b";
const RED = "#c2412d";
const CURTAIN = 420; // milliseconds
const FINGER = 34; // how far from it a finger may land, on the screen
const ONE_TURN = Math.PI / 8; // of the buttons
const SETTLES = 0.12; // how near to a straight line it has to be turned to snap to it
const A_WHILE = 60; // seconds of daylight

const wait = (time) => new Promise((done) => setTimeout(done, time));
const closeCurtain = (closed) => {
  document.body.classList.toggle("curtained", closed);
  return wait(CURTAIN);
};
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function comeDown({ x, z, turn }, much) {
  const d = (3.6 + much * 5.5) * (narrowScreen.matches ? 1.35 : 1);
  // The panel covers the lowest part of the screen, so the place is above the middle.
  Object.assign(viewGoal, {
    x,
    z: z - riverZ(x) * 0.6 + Math.cos(turn) * d * 0.13,
    d,
    el: 0.95,
    az: turn,
    lift: 0,
  });
  Object.assign(view, viewGoal);
}

// What is seen of it while it has no place yet.
function buildPreview({ kind, much }) {
  const look = lookOfPlaced({ kind, much, spot: [0, 0] });
  const of = (name, size) => {
    const { shape, look: material } = landKinds[name];
    const model = new Mesh(shape, material);
    model.scale.setScalar(size);
    model.castShadow = model.receiveShadow = true;
    return model;
  };
  const flat = () =>
    new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9, depthTest: false });
  const ring = new Mesh(new RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), flat());
  const knob = new Mesh(new SphereGeometry(0.13, 16, 10).scale(1, 0.5, 1), flat());
  const [statue, plinth] = [of(look.model, look.size), of("statuePlinth", look.plinth)];
  const models = [statue, plinth, ring, knob];
  ring.renderOrder = knob.renderOrder = 5;
  ring.material.side = DoubleSide;
  models.forEach((model) => world.add(model));
  let around = 0;
  return {
    show({ x, z, turn }, blocked) {
      const floor = floorUnder(x, z);
      around = Math.max(roomOf(much) + 0.08, view.d * 0.055);
      statue.position.set(x, floor + look.lift, z);
      plinth.position.set(x, floor, z);
      statue.rotation.y = plinth.rotation.y = turn;
      ring.position.set(x, floor + 0.015, z);
      ring.scale.setScalar(around);
      knob.position.set(x + Math.sin(turn) * around, floor + 0.02, z + Math.cos(turn) * around);
      knob.scale.setScalar(around);
      [ring, knob].forEach((one) => one.material.color.set(blocked ? RED : GOLD));
    },
    knobAt: ({ x, z, turn }) => ({
      x: x + Math.sin(turn) * around,
      y: floorUnder(x, z),
      z: z + Math.cos(turn) * around,
    }),
    middleOf: ({ x, z }) => ({ x, y: floorUnder(x, z) + (look.size * 0.75) / 2, z }),
    remove() {
      models.forEach((model) => world.remove(model));
      [ring, knob].forEach((one) => (one.geometry.dispose(), one.material.dispose()));
    },
  };
}

export async function placeStatue(request) {
  const { statue, city: index, list } = request;
  const { what, much, names, moves } = statue;
  const [first] = list;
  if (first.x === undefined || window.__fast) {
    request.pick(first.id);
    refreshHud();
    return;
  }
  setBusy(true);
  cityStepsBack();
  await closeCurtain(true);
  waitForDaylight(A_WHILE);
  const before = { ...viewGoal };
  const spot = { x: first.x, z: first.z, turn: first.turn };
  const good = { ...spot };
  comeDown(spot, much);
  const shown = buildPreview(statue);
  sky.clear = true;

  const city = cityForStatues(index);
  const facts = { city: CITIES[index].n };
  const placeEl = byId("placeb");
  const setHidden = (hidden) => {
    placeEl.hidden = hidden;
    placeEl.classList.toggle("statue", !hidden);
    byId("hud").classList.toggle("placing", !hidden);
    byId("tags").classList.toggle("placing", !hidden);
    ["info", "tip", "dlg"].forEach((id) => (byId(id).hidden = true));
  };
  let blocked = null;
  let lined = false;
  // The palms make way for it, so that it can be seen, and are back again if it goes on.
  const others = city.works.filter((work) => work.spot && work !== moves);
  const makeWay = (spots) => makeWayFor(index, city.at ? [] : spots) && drawAgain(index);
  const standing = others.map((work) => spotOfWork(index, city.at, work));
  const say = () => {
    byId("pd").textContent = blocked
      ? PLACING.blocked[blocked]
      : (lined ? PLACING.pair + " " : "") + PLACING.meaning[meaningOf(city, spot.x, spot.z, much)];
    byId("pgo").disabled = !!blocked;
    shown.show(spot, blocked);
  };
  const moveTo = (x, z) => {
    const line = inLine(city, x, z, much, moves);
    if (line && !lined) {
      sound.sfx("pick");
      spot.turn = line.turn;
    }
    lined = !!line;
    Object.assign(spot, { x: line?.x ?? x, z: line?.z ?? z });
    blocked = inTheWay(city, spot.x, spot.z, much, moves);
    if (!blocked) {
      Object.assign(good, spot);
      makeWay([...standing, { ...spot, size: much }]);
    }
    say();
  };
  const turnTo = (turn) => {
    const straight = Math.round(turn / (Math.PI / 2)) * (Math.PI / 2);
    spot.turn = good.turn = Math.abs(turn - straight) < SETTLES ? straight : turn;
    say();
  };

  // ---- Fingers and the mouse ----

  const canvas = byId("c");
  let holds = null; // { id, turns, dx, dz }
  const near = (event, at, reach) => {
    const [x, y] = screenAt(at);
    return Math.hypot(event.clientX - x, event.clientY - y) < reach;
  };
  const down = (event) => {
    if (holds || event.button > 0) {
      return;
    }
    const ground = groundAt(event.clientX, event.clientY);
    const [atX, atY] = screenAt({ x: spot.x, y: floorUnder(spot.x, spot.z), z: spot.z });
    const [topX, topY] = screenAt(shown.middleOf(spot));
    const half = Math.max(FINGER, Math.hypot(topX - atX, topY - atY) * 1.6);
    const turns = near(event, shown.knobAt(spot), FINGER * 0.8);
    if (!ground || !(turns || near(event, shown.middleOf(spot), half))) {
      return;
    }
    event.stopImmediatePropagation();
    canvas.setPointerCapture(event.pointerId);
    holds = { id: event.pointerId, turns, dx: spot.x - ground.x, dz: spot.z - ground.z };
  };
  const drag = (event) => {
    if (holds?.id !== event.pointerId) {
      return;
    }
    event.stopImmediatePropagation();
    const ground = groundAt(event.clientX, event.clientY);
    if (!ground) {
      return;
    }
    if (holds.turns) {
      turnTo(Math.atan2(ground.x - spot.x, ground.z - spot.z));
    } else {
      moveTo(ground.x + holds.dx, ground.z + holds.dz);
    }
  };
  let sliding = 0;
  const slideBack = () => {
    // It goes back to the last place where it could stand.
    const [dx, dz] = [good.x - spot.x, good.z - spot.z];
    const far = Math.hypot(dx, dz);
    const share = far < 0.01 ? 1 : 0.25;
    Object.assign(spot, { x: spot.x + dx * share, z: spot.z + dz * share });
    blocked = share === 1 ? null : blocked;
    say();
    sliding = share === 1 ? 0 : requestAnimationFrame(slideBack);
  };
  const up = (event) => {
    if (holds?.id !== event.pointerId) {
      return;
    }
    event.stopImmediatePropagation();
    holds = null;
    if (blocked) {
      slideBack();
    } else {
      sound.sfx("drop");
    }
  };
  const listeners = { pointerdown: down, pointermove: drag, pointerup: up, pointercancel: up };
  Object.entries(listeners).forEach(([name, act]) => canvas.addEventListener(name, act, true));
  // The ring keeps its size on the screen while the view comes nearer or goes away.
  let frame = requestAnimationFrame(function keepRing() {
    shown.show(spot, blocked);
    frame = requestAnimationFrame(keepRing);
  });

  // ---- The panel ----

  const button = (words, act) => {
    const one = make("button", "", words);
    one.type = "button";
    one.onclick = act;
    return one;
  };
  const nameEl = byId("statuename");
  let next = 0;
  byId("ph").textContent = fill(PLACING.title[what], facts);
  byId("pk").textContent = PLACING.how;
  byId("pn").hidden = !names?.length;
  byId("pn").querySelector("label").textContent = PLACING.name;
  byId("pother").textContent = PLACING.another;
  nameEl.maxLength = LONGEST_NAME;
  nameEl.value = names?.[0] ?? "";
  byId("pother").onclick = () => {
    sound.sfx("page");
    next = (next + 1) % names.length;
    nameEl.value = names[next];
  };
  byId("pl").replaceChildren(
    button(PLACING.left, () => (sound.sfx("page"), turnTo(spot.turn - ONE_TURN))),
    button(PLACING.right, () => (sound.sfx("page"), turnTo(spot.turn + ONE_TURN))),
  );
  byId("pgo").textContent = PLACING.seal;
  const usual = byId("pback").textContent;
  byId("pback").textContent = PLACING.back;
  moveTo(spot.x, spot.z);
  setHidden(false);
  closeCurtain(false);

  const sealed = await new Promise((done) => {
    byId("pgo").onclick = () => !blocked && done(true);
    byId("pback").onclick = () => done(false);
  });
  sound.sfx(sealed ? "drop" : "page");
  cancelAnimationFrame(frame);
  cancelAnimationFrame(sliding);
  Object.entries(listeners).forEach(([name, act]) => canvas.removeEventListener(name, act, true));
  byId("pback").textContent = usual;
  byId("pn").hidden = true;
  setHidden(true);
  await closeCurtain(true);
  shown.remove();
  sky.clear = false;
  Object.assign(viewGoal, before, { d: clamp(before.d, 8, 30) });
  Object.assign(view, viewGoal);
  makeWay(city.works.filter((work) => work.spot).map((work) => spotOfWork(index, city.at, work)));
  if (sealed) {
    const egypt = rememberEgypt();
    request.pick({ ...good, name: nameEl.value });
    refreshHud();
    noteChanges(egypt);
    await showChanges();
  } else {
    request.back();
  }
  document.body.classList.remove("curtained");
}
