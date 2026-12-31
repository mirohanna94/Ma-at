// Whatever the pharaoh has done to Egypt is something to watch. Nobody talks over it: the words and the buttons make way, the
// camera goes there, and it is played from its beginning to its end. It can be skipped. If the pharaoh can't see the map just
// then, because they are at court or in a room of the palace, the map waits with it until they can.
//
//   const before = rememberEgypt();  ...the pharaoh decides something...  noteChanges(before);  await showChanges();
//
// To put another kind of change on the stage, add it to `noteChanges` and give it: `hold` and `release`, which keep the map as it
// was and let it go on, `view(age)`, `over(age)`, and `words`. With `curtain`, the seconds that it takes, time passes before it
// begins, until there is daylight for it, or until `begins` says.
import { siteSpot } from "../art/spots.js";
import { holdPalaceColour, palaceIsPainted } from "../art/royal-colour.js";
import { waitForDaylight, waitForNight } from "../art/daylight.js";
import { channels } from "../art/channels.js";
import { onTheMove } from "../art/living-land.js";
import { finishWithin, shownShare } from "../art/site-progress.js";
import { TAKEN_DOWN_IN } from "../art/show-state.js";
import { cheeredFor, gatherAt, letThemGo } from "../center-stage/at-a-building.js";
import { buildingName, buildingsToCome, thingsToCome } from "../center-stage/on-the-way.js";
import { ageOfFestival, beginFestival, endFestival, squareOf } from "../center-stage/festival.js";
import { SCENES } from "../center-stage/festival-script.js";
import { ageOfGod, beginGod, expectGod, forgetGod, templeFrontOf } from "../center-stage/raising-gods.js";
import {
  ageOfStatue,
  beginStatue,
  expectStatue,
  forgetStatue,
  lookAtStatue,
  statueTakes,
} from "../center-stage/hauling-statue.js";
import { GODS_TAKE, HALTS, STANDS, UPRIGHT, whereGodIs } from "../center-stage/way-of-a-god.js";
import { lastFestival } from "../festival/held.js";
import { byId } from "../lib/dom.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { isPortrait, view, viewGoal } from "../movement/camera.js";
import { atTheWall, flight } from "../movement/court-flight.js";
import { awayInPalace } from "../movement/palace-camera.js";
import { COLOUR_NAMES } from "../regalia/text.js";
import { palaceColour, palaceLook } from "../regalia/store.js";
import { PALACE_SPOT } from "../map/palace-spot.js";
import { placedStatues } from "../rules/placed-statues.js";
import { state } from "../rules/state.js";
import { hasWholeStatue } from "../rules/statue-damage.js";
import { godOf } from "../rules/temples.js";
import { sound } from "../sound/music.js";
import { NAMELESS, ON_STAGE, STATUES_ON_STAGE } from "../text/center-stage.js";
import { CITIES } from "../text/cities.js";
import { BUILDINGS } from "../text/places.js";
import { cityStepsBack } from "./city-view.js";
import { busy, setBusy } from "./session.js";

const CURTAIN = 420; // milliseconds
const COMES_THERE = 1.4; // seconds that the camera has to get there
const LAST_LOOK = 2.5;

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const smooth = (share) => share * share * (3 - 2 * share);

// ---- The camera ----

// Looks at a place on the map, or `lift` above it. `az` is which way, in the measurements of the map.
const lookAt = ({ x, z }, d, el, az = 0, lift = 0) => ({ x, z: z - riverZ(x) * 0.6, d, el, az, lift });
const nearest = (az) => az + Math.round((viewGoal.az - az) / TAU) * TAU;
const wider = (d, much) => (isPortrait() ? d * much : d);

// Goes slowly from each shot to the next, so nothing is cut: { at, ...numbers }.
function shotAt(shots, age) {
  const next = shots.findIndex(({ at }) => at > age);
  const [from, to] = next < 0 ? [shots.at(-1), shots.at(-1)] : [shots[Math.max(0, next - 1)], shots[next]];
  const share = from === to ? 1 : smooth((age - from.at) / (to.at - from.at));
  return Object.fromEntries(Object.keys(from).map((key) => [key, lerp(from[key], to[key], share)]));
}

// The shots of the golden god, seen from the river: when, how far away, how high, how far round to the side, and how much the
// view stays with the gate instead of the god. It goes slowly from each to the next, so nothing is cut.
const SHOTS = [
  { at: 0, d: 4, el: 0.4, side: 0.3, up: 0.35, gate: 0.05 },
  { at: UPRIGHT, d: 4.7, el: 0.26, side: 0.2, up: 1.1, gate: 0.1 },
  { at: HALTS, d: 4.6, el: 0.24, side: 0.05, up: 1.1, gate: 0.15 },
  { at: STANDS - 1, d: 4.2, el: 0.22, side: -0.15, up: 1.05, gate: 0.1 },
  { at: STANDS + 2.5, d: 4.8, el: 0.24, side: -0.1, up: 1.1, gate: 0.6 },
  { at: GODS_TAKE, d: 6.2, el: 0.32, side: 0, up: 1, gate: 1 },
];
function viewOfGod(index, age) {
  const shot = shotAt(SHOTS, age);
  const at = templeFrontOf(index);
  const god = whereGodIs(at, age);
  const [across, ahead] = [lerp(god.x, 0, shot.gate), lerp(god.z, at.front, shot.gate * 0.6)];
  const spot = {
    x: at.x + (across * Math.cos(at.turn) + ahead * Math.sin(at.turn)) * at.scale,
    z: at.z + (ahead * Math.cos(at.turn) - across * Math.sin(at.turn)) * at.scale,
  };
  const size = at.scale / 0.76;
  // Where the temple is small, the palms along the way are tall beside it, and the view has to be from higher between them.
  const between = Math.min(1, size) ** 2;
  const el = shot.el + (1 - between) * 0.3;
  return lookAt(
    spot,
    wider(shot.d * size * (1.25 - between * 0.25), 1.5),
    el,
    nearest(at.turn + shot.side * between),
    shot.up * size,
  );
}

// The shots of the festival: how far away, how high, how far round, and what they look at, in the size of one person.
const NIGHT_SHOTS = [
  { at: 0, d: 22, el: 0.34, side: 0.35, x: 0, z: -0.8 },
  { at: 7, d: 10.5, el: 0.27, side: 0.15, x: -0.4, z: -0.2 },
  { at: 13, d: 8.3, el: 0.25, side: -0.05, x: 1.1, z: -0.1 },
  { at: 20, d: 8.3, el: 0.27, side: 0.1, x: -1.1, z: -0.1 },
  { at: 29, d: 18, el: 0.36, side: -0.25, x: 0, z: -0.4 },
];
const DAWN_SHOTS = [
  { at: 0, d: 12, el: 0.3, side: -0.25, x: -0.3, z: -0.6 },
  { at: 7.5, d: 9, el: 0.25, side: -0.1, x: -0.1, z: -0.4 },
  { at: 13, d: 10, el: 0.18, side: 0.05, x: 0, z: -1.5 },
  { at: 20, d: 8.8, el: 0.16, side: 0.1, x: -0.4, z: -1.4 },
  { at: 26, d: 18, el: 0.3, side: 0.2, x: 0, z: -0.8 },
];
export function viewOfFestival(city, part, age) {
  const shots = part === "dawn" ? DAWN_SHOTS : NIGHT_SHOTS;
  const at = squareOf(city);
  const shot = shotAt(shots, age);
  const spot = {
    x: at.x + (shot.x * Math.cos(at.turn) + shot.z * Math.sin(at.turn)) * at.unit,
    z: at.z + (shot.z * Math.cos(at.turn) - shot.x * Math.sin(at.turn)) * at.unit,
  };
  const high = at.floor + (0.4 + (at.quay ? at.quay.high : 0)) * at.unit;
  return lookAt(spot, wider(shot.d * at.unit, 1.6), shot.el, nearest(at.turn + shot.side), high);
}

const slowly = (spot, d, el, much = 1.35) => {
  const az = nearest(0);
  return (age) =>
    lookAt(spot, wider(d - Math.min(1, age / 20) * d * 0.12, much), el, az + 0.32 - age * 0.022);
};

// ---- What there is to see ----

const givenGod = (index) => ({
  curtain: GODS_TAKE,
  words: fill(ON_STAGE.god, { god: godOf(index).g, city: CITIES[index].n }),
  hold: () => expectGod(index),
  release: () => beginGod(index),
  view: (age) => viewOfGod(index, Math.max(ageOfGod(index), Math.min(age, 0))),
  over: () => ageOfGod(index) >= GODS_TAKE,
  drop: () => forgetGod(index),
  stillThere: () => hasWholeStatue(state.cities[index]) && !state.cities[index].dead,
});

const raisedThing = (thing) => {
  let stoodAt = null; // the land may take its time, as when the view is still on its way there
  return {
    words: STATUES_ON_STAGE[thing.kind.replace(/\d$/, "")] ?? "",
    hold: () => thingsToCome.add(thing.name),
    release: () => thingsToCome.delete(thing.name),
    view: slowly(thing, 3.6, 0.6),
    over(age) {
      stoodAt ??= thing.grown >= 1 || !thing.wanted ? age : null;
      return stoodAt !== null && age > stoodAt + LAST_LOOK;
    },
    drop: () => thingsToCome.delete(thing.name),
  };
};

// A statue comes to the place that the pharaoh chose for it, or gets another one, or is turned round. The view goes along with it
// and then round to its front.
function viewOfStatue(statue, age) {
  const { x, z, sees, follows, high, floor } = lookAtStatue(statue, age);
  const share = statue.times ? smooth(clamp((age - statue.times.there) / 4, 0, 1)) : 0;
  const side = nearest(follows);
  const front = side + Math.atan2(Math.sin(sees - side), Math.cos(sees - side));
  const d = 1.55 + high * 3.4;
  // Between houses only somebody who looks from high up sees what is in the street.
  const el = high < 0.5 ? 0.98 : 0.6;
  return lookAt(
    { x, z },
    wider(d * lerp(1.12, 0.92, share), 1.35),
    el,
    lerp(side, front, share),
    floor + high * 0.4,
  );
}
function placedStatue({ index, work }, how, from) {
  const facts = { name: work.name ?? NAMELESS[work.kind], city: CITIES[index].n };
  let statue = null;
  return {
    curtain: work.giant ? 32 : 18,
    words: fill(ON_STAGE[how], facts),
    hold: () => (statue = expectStatue(index, work, from)),
    release: () => beginStatue(statue),
    view: (age) => (statue.times ? viewOfStatue(statue, age) : { ...viewGoal }),
    over: () => ageOfStatue(statue) >= statueTakes(statue),
    drop: () => forgetStatue(statue),
    stillThere: () => !state.cities[index].dead && !work.fallen,
  };
}
const spotsNow = () => new Map(placedStatues().map(({ work }) => [work, work.spot]));
function statuesPlaced(before) {
  return placedStatues().flatMap(({ index, work }) => {
    const old = before.get(work);
    const [x, z, turn] = work.spot;
    if (!old) {
      return [placedStatue({ index, work }, "placed")];
    }
    if (old[0] !== x || old[1] !== z) {
      return [placedStatue({ index, work }, "moved")];
    }
    return old[2] === turn ? [] : [placedStatue({ index, work }, "turnedAway", old[2])];
  });
}

const LAST_STONES = 11; // seconds
const CHEERS = 5;
function aroundBuilding(building, taken) {
  const name = buildingName(building);
  const [x, z] = siteSpot(building.at);
  const thing = BUILDINGS[building.type].n;
  return {
    words: fill(ON_STAGE[taken ? "takenDown" : "finished"], { thing }),
    hold: () => buildingsToCome.add(name),
    release() {
      buildingsToCome.delete(name);
      finishWithin(building, LAST_STONES);
      gatherAt(building, taken);
    },
    view: slowly({ x, z: z + 0.8 }, building.great ? 15 : 11, 0.5, 1.5),
    over: (age) =>
      taken ? age > COMES_THERE + TAKEN_DOWN_IN + 2.5 : shownShare(building) >= 1 && cheeredFor() > CHEERS,
    drop() {
      buildingsToCome.delete(name);
      letThemGo();
    },
  };
}

// The festival of drunkenness. The night and the morning are watched one after the other, unless the pharaoh was there and talked
// to people in between.
const theFestival = (city, part) => ({
  curtain: SCENES[part].takes,
  begins: () => waitForNight(part === "dawn"),
  words: fill(ON_STAGE[part === "dawn" ? "goddess" : "festival"], { city: CITIES[city].n }),
  release: () => beginFestival(city, part),
  view: (age) => viewOfFestival(city, part, Math.min(age, ageOfFestival())),
  over: () => ageOfFestival() >= SCENES[part].takes,
  drop: endFestival,
  stillThere: () => !state.cities[city].dead,
});
function festivalToSee(before) {
  const last = lastFestival();
  if (!last || partOf(last) === before) {
    return [];
  }
  const parts = last.part === "whole" ? ["night", "dawn"] : [last.part];
  return parts.map((part) => theFestival(last.seen, part));
}
const partOf = (last) => last && last.turn + "." + last.part;

const waterReturns = (index) => {
  const { x, z } = channels[index];
  return {
    words: fill(ON_STAGE.water, { city: CITIES[index].n }),
    view: slowly({ x, z }, 13, 0.55),
    over: (age) => age > 8,
  };
};

// The painters are done, and the pharaoh's colour comes down beside the gate.
function paintedPalace() {
  let doneAt = null;
  return {
    words: fill(ON_STAGE.colour, { colour: COLOUR_NAMES[palaceColour()] }),
    hold: () => holdPalaceColour(true),
    release: () => holdPalaceColour(false),
    view: slowly({ x: PALACE_SPOT.x, z: PALACE_SPOT.z - 0.6 }, 9, 0.55),
    over(age) {
      doneAt ??= palaceIsPainted() ? age : null;
      return doneAt !== null && age > doneAt + LAST_LOOK;
    },
    drop: () => holdPalaceColour(false),
  };
}

// ---- Noticing it ----

/** Has to be called before the pharaoh decides, or before a season passes. */
export const rememberEgypt = () => ({
  game: state,
  gods: state.cities.map(hasWholeStatue),
  dug: state.cities.map((city) => city.dug),
  built: [...(state.built ?? [])],
  moving: new Set(onTheMove()),
  festival: partOf(lastFestival()),
  placed: spotsNow(),
  colour: palaceLook(),
});

let waiting = []; // what hasn't been seen yet: { game, ...what there is to see }
let playing = null; // a promise while something is on the stage
let played = 0;
/** How many times something has been watched. Whoever wants to look at the same thing can tell that it has been seen. */
export const timesWatched = () => played;

/** Compares Egypt with how it was, and keeps back what there is to see. The map has to know the new state already. */
export function noteChanges(
  { game, gods, dug, built, moving, festival, placed, colour },
  { statues = true } = {},
) {
  if (game !== state || window.__fast) {
    return false;
  }
  const same = (one, other) => buildingName(one) === buildingName(other);
  const sights = [
    ...festivalToSee(festival),
    ...(palaceLook() && palaceLook() !== colour ? [paintedPalace()] : []),
    ...statuesPlaced(placed),
    ...state.cities.flatMap((city, index) =>
      !gods[index] && hasWholeStatue(city) && !city.dead ? [givenGod(index)] : [],
    ),
    ...state.cities.flatMap((city, index) =>
      city.dug && city.dug !== dug[index] && channels[index] ? [waterReturns(index)] : [],
    ),
    ...state.built
      .filter((one) => !built.some((old) => same(old, one)))
      .map((one) => aroundBuilding(one, false)),
    ...built
      .filter((old) => !state.built.some((one) => same(old, one)) && state.site?.at !== old.at)
      .map((old) => aroundBuilding(old, true)),
    ...(statues ? [...onTheMove()] : [])
      .filter(
        (thing) =>
          !moving.has(thing) &&
          thing.way === "raised" &&
          thing.wanted &&
          thing.lasts &&
          !/statues\d{3}$/.test(thing.name) &&
          STATUES_ON_STAGE[thing.kind],
      )
      .slice(0, 1)
      .map(raisedThing),
  ];
  // What the pharaoh has placed has a scene of its own.
  for (const sight of sights) {
    sight.hold?.();
    waiting.push({ game: state, ...sight });
  }
  return sights.length > 0;
}

/** Whether Egypt can be seen now. */
const canSeeTheMap = () => !atTheWall() && !flight.at && !awayInPalace();
export const somethingToSee = () => waiting.length > 0 && canSeeTheMap();

// ---- Watching it ----

const wait = (time) => new Promise((done) => setTimeout(done, time));
const closeCurtain = (closed) => {
  document.body.classList.toggle("curtained", closed);
  return wait(CURTAIN);
};

async function play(sight) {
  const before = { ...viewGoal };
  const bar = byId("stagebar");
  document.body.classList.add("onstage");
  cityStepsBack();
  byId("stagesays").textContent = sight.words;
  if (sight.curtain) {
    await closeCurtain(true);
    (sight.begins ?? waitForDaylight)(sight.curtain);
    Object.assign(viewGoal, sight.view(0));
    Object.assign(view, viewGoal);
    sight.release?.();
    closeCurtain(false);
  }
  bar.hidden = false;
  await new Promise((done) => {
    const from = { ...viewGoal };
    const began = performance.now();
    let released = !!sight.curtain;
    let last = null; // where this left the camera. If it's somewhere else now, the player has taken it.
    let steered = false;
    let frame = 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      removeEventListener("keydown", onKey, true);
      if (!released) {
        sight.release?.();
      }
      done();
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        finish();
      }
    };
    const step = () => {
      const age = (performance.now() - began) / 1000;
      if (!released && age > COMES_THERE * 0.7) {
        released = true;
        sight.release?.();
      }
      if (last && Object.keys(last).some((key) => Math.abs(last[key] - viewGoal[key]) > 1e-6)) {
        steered = true;
      }
      if (!steered) {
        const goal = sight.view(age);
        const share = sight.curtain ? 1 : smooth(clamp(age / COMES_THERE, 0, 1));
        for (const key in goal) {
          viewGoal[key] = lerp(from[key], goal[key], share);
        }
        last = { ...viewGoal };
      }
      if (released && sight.over(age)) {
        finish();
      } else {
        frame = requestAnimationFrame(step);
      }
    };
    byId("stagego").onclick = () => {
      sound.sfx("page");
      finish();
    };
    addEventListener("keydown", onKey, true);
    frame = requestAnimationFrame(step);
  });
  bar.hidden = true;
  if (sight.curtain) {
    await closeCurtain(true);
    sight.drop?.();
    Object.assign(viewGoal, before);
    Object.assign(view, before);
    closeCurtain(false);
  } else {
    sight.drop?.();
    Object.assign(viewGoal, before);
    await wait(CURTAIN);
  }
  document.body.classList.remove("onstage");
}

async function playAll() {
  const wasBusy = busy;
  setBusy(true);
  while (somethingToSee()) {
    const sight = waiting.shift();
    if (sight.game !== state || sight.stillThere?.() === false) {
      sight.drop?.();
    } else {
      played++;
      await play(sight);
    }
  }
  setBusy(wasBusy);
}

/** Shows everything that waits to be seen, one after the other. Finishes at once if there is nothing, or if the map can't be seen. */
export function showChanges() {
  if (!playing && somethingToSee()) {
    playing = playAll().finally(() => (playing = null));
  }
  return playing ?? Promise.resolve();
}

/** Another game has been opened. */
export function forgetChanges() {
  waiting.forEach((sight) => sight.drop?.());
  waiting = [];
}
