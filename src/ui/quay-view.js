// At the quay: the view is on a boat that's being loaded, and a panel shows what is on each boat. Nobody needs to come here,
// because the boats load themselves. Tap something, and then where it should go instead. The harbour master answers.
import { drawFace } from "../art/faces.js";
import { GOODS_SIGNS } from "../art/goods-signs.js";
import { byId, make } from "../lib/dom.js";
import { riverZ } from "../map/geography.js";
import { isPortrait, lookAtPlace, viewGoal } from "../movement/camera.js";
import { quayOf } from "../movement/metal-boats.js";
import { goalName, isWorn, roomOn } from "../rules/boats.js";
import { harbourMasterComes, harbourMasterIs, harbourMasterSpeaks } from "../rules/harbour-master.js";
import {
  boatsAtTheQuay,
  boatsLoading,
  canStepIn,
  goodsLeaving,
  goodsOn,
  goodsWithoutBoat,
  isFull,
  putOnBoat,
  takeOffBoat,
} from "../rules/loading.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { QUAY, QUAY_PANEL } from "../text/harbour-master.js";
import { personFor } from "./people.js";
import { saveGame } from "./saves.js";
import { busy, setBusy } from "./session.js";

const CLOSE = 12;
const ABOVE_THE_PANEL = 6.5; // so that the quay isn't behind it
const YEAR = 3; // seasons

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

let before = null; // where the view was
let master = null;
let says = "";
let chosen = null; // the id of the load that's being moved
let shownBoat = null;

function goTo(boatId) {
  const quay = quayOf(boatId);
  if (!quay) {
    return;
  }
  shownBoat = boatId;
  const x = quay.tied ? quay.x : quay.from;
  // The more of the screen the panel covers, the higher up the quay has to be.
  const covered = byId("quay").offsetHeight / innerHeight;
  const down = ABOVE_THE_PANEL * covered * (isPortrait() ? 1.5 : 1);
  lookAtPlace({ x, z: riverZ(x) + down, d: CLOSE });
}

function seal(load) {
  const { box, path } = GOODS_SIGNS[load.metal];
  const button = make("button", "seal " + load.metal);
  button.type = "button";
  button.innerHTML = `<svg viewBox="${box}" aria-hidden="true"><path transform="scale(1,-1)" d="${path}"/></svg>`;
  const words = make("span", "", `${amountOf(load.metal, load.n)} ${unitOf(load.metal)} of ${load.metal}`);
  words.append(make("small", "", fill(QUAY_PANEL.goes, { city: goalName(load.to) })));
  if (load.by === "donkey") {
    words.append(make("small", "", QUAY_PANEL.donkeySlow));
  }
  button.append(words);
  button.setAttribute("aria-pressed", String(chosen === load.id));
  button.onclick = (event) => {
    event.stopPropagation();
    chosen = chosen === load.id ? null : load.id;
    sound.sfx("page");
    show();
  };
  return button;
}

function howOld(boat) {
  const mended = boat.mended !== undefined && boat.mended > boat.built;
  const years = Math.floor((state.turn - (mended ? boat.mended : boat.built)) / YEAR);
  const text = QUAY_PANEL[(mended ? "mended" : "built") + (years ? "" : "Now")];
  return fill(text, { years: years === 1 ? "a year" : `${years} years` });
}

const line = (which, facts = {}) => fill(QUAY[which][harbourMasterIs()], facts);

const chosenLoad = () => goodsLeaving().find((load) => load.id === chosen);

function moveTo(boat) {
  const load = chosenLoad();
  if (!load) {
    says = QUAY.gone;
  } else if (isFull(boat)) {
    says = line("full");
    show();
    return; // it's still chosen, so that something else can be taken off first
  } else {
    const wanted = load.n;
    const moved = putOnBoat(load, boat);
    says = line(moved < wanted - 0.04 ? "some" : isFull(boat) ? "nowFull" : "moved");
    sound.sfx("drop");
    saveGame();
  }
  chosen = null;
  show();
  // The view waits for the boat to have a quay of her own.
  setTimeout(() => !byId("quay").hidden && goTo(boat.id), 200);
}

function takeOff() {
  const load = chosenLoad();
  const went = load && takeOffBoat(load);
  says = went ? line(went.walks ? "walks" : "floats") : QUAY.gone;
  chosen = null;
  sound.sfx("drop");
  saveGame();
  show();
}

function card(title, about, loads, target) {
  const box = make("div", "hold");
  const head = make("div", "head");
  head.append(make("b", "", title), ...about.map((text) => make("small", "", text)));
  box.append(head, ...loads.map(seal));
  if (target) {
    const button = make("button", "here", target.words);
    button.type = "button";
    button.onclick = target.act;
    box.append(button);
  }
  return box;
}

function boatCard(boat) {
  const goods = goodsOn(boat);
  const load = chosenLoad();
  const room = roomOn(boat);
  const box = card(
    boat.n,
    [howOld(boat), goods.length ? (isFull(boat) ? QUAY_PANEL.full : howFull(room)) : QUAY_PANEL.empty],
    goods,
    load && load.boat !== boat.id ? { words: QUAY_PANEL.here, act: () => moveTo(boat) } : null,
  );
  box.classList.toggle("on", shownBoat === boat.id);
  box.onclick = () => {
    goTo(boat.id);
    show();
  };
  return box;
}
// In the measure of what is being moved, or as gold.
function howFull(room) {
  const thing = chosenLoad()?.metal ?? "gold";
  return fill(QUAY_PANEL.room, { room: `${amountOf(thing, room)} ${unitOf(thing)} of ${thing}` });
}

function show() {
  const page = byId("quay");
  const person = personFor(master);
  const face = make("div", "qface");
  face.innerHTML = drawFace(person.look, "calm");
  const words = make("p", "", says);
  words.setAttribute("role", "status");
  const name = make("b", "", person.n);
  name.append(make("small", "", person.r));
  const speech = make("div", "qsays");
  speech.append(name, words);
  const who = make("div", "qwho");
  who.append(face, speech);

  const load = chosenLoad();
  const floats = goodsWithoutBoat("felucca");
  const walks = goodsWithoutBoat("donkey");
  const holds = make("div", "holds");
  holds.append(...boatsAtTheQuay().map(boatCard));
  const off = load?.by === "boat" ? { words: QUAY_PANEL.bank, act: takeOff } : null;
  if (floats.length || off) {
    holds.append(card(QUAY_PANEL.felucca, [], floats, off));
  }
  if (walks.length) {
    holds.append(card(QUAY_PANEL.donkey, [], walks));
  }

  const foot = make("div", "r");
  const leave = make("button", "big", QUAY_PANEL.leave);
  leave.type = "button";
  leave.onclick = closeQuay;
  foot.append(make("span", "", load ? QUAY_PANEL.where : QUAY_PANEL.pick), leave);
  const scrolled = page.querySelector(".holds")?.scrollLeft ?? 0;
  page.replaceChildren(who, holds, foot);
  holds.scrollLeft = scrolled;
}

export function openQuay(boatId = boatsLoading()[0]?.id) {
  if (busy || !canStepIn() || !byId("quay").hidden) {
    return;
  }
  setBusy(true);
  sound.sfx("page");
  before = { ...viewGoal };
  master = harbourMasterComes();
  chosen = null;
  // Whoever doesn't like the pharaoh says nothing about a bad boat. She lies lower in the water, for anybody who looks.
  const worn = harbourMasterSpeaks() && boatsLoading().find(isWorn);
  says = worn ? line("worn", { boat: worn.n }) : line("greet");
  document.body.classList.add("at-quay");
  byId("info").hidden = true;
  shownBoat = boatId;
  show();
  byId("quay").hidden = false;
  goTo(boatId);
}

function closeQuay() {
  byId("quay").hidden = true;
  document.body.classList.remove("at-quay");
  Object.assign(viewGoal, before);
  setBusy(false);
}

export function setUpQuay() {
  addEventListener("keydown", (event) => event.key === "Escape" && !byId("quay").hidden && closeQuay());
}
