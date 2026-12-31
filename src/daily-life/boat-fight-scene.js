// Where everybody and everything is at one second of the fight between two boats. What they do is in boat-fight-script.js, and
// boat-fight.js draws it.
import { Vector3 } from "three";
import { clamp, lerp } from "../lib/maths.js";
import { holdRope, lookAt, makeKeyedPerson, placeBody, placePole } from "../movement/keyed-people.js";
import {
  ABOARD,
  BOATS,
  CAST,
  DROPS_POLE,
  EYES,
  KNOCKS,
  LAYS_DOWN,
  LEAVES_HIS_POLE,
  LEAVES_THE_BOAT,
  PICKS_UP,
  TAKES_HIS_POLE,
  TOUCHES,
  WORK_LASTS,
  netComes,
  LASTS,
} from "./boat-fight-script.js";

export const smooth = (value) => {
  const share = clamp(value, 0, 1);
  return share * share * (3 - 2 * share);
};

// ---- The boats ----
// Both boats are worked out for the whole fight at once, in small steps: the people in them press them down where they stand, a jump
// lets go of them and lands on them, and somebody who goes over the side pushes them away. So the fight can be stopped, or
// gone through backwards, and is the same every time.

const STEP = 1 / 60;
export const FALLS = 4.1; // how fast things fall on the map, in a second for every second
export const DECK = 0.085;
export const CANOE = [0.9, 0.82, 1.08];
const FIGHTER = 0.28; // where they stand, from the middle of the boat towards the other one
const MATE = -0.34;
const CREWS = [
  ["small", "mateOfSmall"],
  ["big", "mateOfBig"],
];
const NOSE = 2 * Math.PI * 0.85;
const SIDE = 2 * Math.PI * 0.62;
const UP = 2 * Math.PI * 1.15;

// How far a boat tilts in the end when a man in it moves over.
const FEELS_NOSE = 4.2 / NOSE / NOSE;
const FEELS_SIDE = 15 / SIDE / SIDE;

const inTheBoat = (name, second) => name !== "big" || second < LEAVES_THE_BOAT || second > ABOARD;

const spare = {};
const WEIGHS = ["hip", "root"]; // all of a man that a boat feels
function workOutBoats() {
  const many = Math.ceil((LASTS + WORK_LASTS) / STEP) + 2;
  // They have been at work for a while when it begins, so the beginning is just like the end.
  const early = Math.round((WORK_LASTS * 2) / STEP);
  return CREWS.map((crew, boat) => {
    const path = new Float32Array(many * 4);
    const men = crew.map((name, i) => ({ name, along: i ? MATE : FIGHTER, was: null, fell: 0, ran: 0 }));
    const knocks = KNOCKS.filter((knock) => knock.boat === boat);
    const s = { nose: 0, side: 0, up: 0, back: 0 };
    const v = { nose: 0, side: 0, up: 0, back: 0 };
    for (let i = -early; i < many; i++) {
      const second = i < 0 ? LASTS + ((i * STEP + WORK_LASTS * 2) % WORK_LASTS) : i * STEP;
      let [weight, nose, side, runs] = [0, 0, 0, 0];
      for (const man of men) {
        const { hip, root } = CAST[man.name].read(second, spare, WEIGHS);
        const high = hip[1] + root[1];
        const forward = hip[0] + root[0];
        const was = man.was ?? { high, forward };
        const [falls, moves] = [(high - was.high) / STEP, (forward - was.forward) / STEP];
        const presses = inTheBoat(man.name, second) ? clamp(1 + (falls - man.fell) / STEP / FALLS, 0, 3) : 0;
        weight += presses;
        nose += presses * (man.along + forward);
        side += presses * (hip[2] + root[2]);
        runs += clamp((moves - man.ran) / STEP, -12, 12);
        Object.assign(man, { was: { high, forward }, fell: falls, ran: moves });
      }
      for (const knock of knocks) {
        if (second >= knock.at && second < knock.at + STEP) {
          for (const name in v) {
            v[name] += knock[name] ?? 0;
          }
        }
      }
      v.nose += (-NOSE * NOSE * s.nose - 2 * 0.17 * NOSE * v.nose + (nose - FIGHTER - MATE) * 4.2) * STEP;
      v.side += (-SIDE * SIDE * s.side - 2 * 0.13 * SIDE * v.side + side * 15) * STEP;
      v.up += (-UP * UP * s.up - 2 * 0.28 * UP * v.up - (weight - 2) * 0.75) * STEP;
      v.back += (-5 * s.back - 2.4 * v.back + runs * 0.16) * STEP;
      let at = i * 4;
      for (const name in s) {
        s[name] += v[name] * STEP;
        if (i >= 0) {
          path[at++] = s[name];
        }
      }
    }
    return path;
  });
}

let boatPaths = null;
const boatNow = { nose: 0, side: 0, up: 0, back: 0 };
function readBoat(boat, second) {
  boatPaths ??= workOutBoats();
  const path = boatPaths[boat];
  const at = clamp(second / STEP, 0, path.length / 4 - 2);
  const first = Math.floor(at);
  Object.keys(boatNow).forEach((name, i) => {
    boatNow[name] = lerp(path[first * 4 + i], path[first * 4 + 4 + i], at - first);
  });
  // The river itself never stands still. It goes round a whole number of times, so that the end fits the beginning.
  const river = (times, late) => Math.sin(((second / WORK_LASTS) * times + late + boat * 0.37) * Math.PI * 2);
  boatNow.nose += river(3, 0) * 0.012;
  boatNow.side += river(2, 0.3) * 0.022;
  boatNow.up += (river(3, 0.6) + river(5, 0.1)) * 0.003;
  return boatNow;
}

// ---- Everybody ----

const SIZES = { big: 1.07, small: 0.95, mateOfBig: 0.99, mateOfSmall: 1.01 };
const NAMES = Object.keys(SIZES);
const targets = {};
const eyesOn = new Vector3();
const eyesFrom = new Vector3();
const touch = { at: new Vector3(), touches: false };

/** A fight at one place on the water. sceneAt() puts everybody where they are at one second of it. */
export function makeScene(place, looksOf = {}) {
  const people = Object.fromEntries(
    NAMES.map((name, i) => [
      name,
      makeKeyedPerson({
        tracks: CAST[name],
        mirror: name.endsWith("mall") ? 1 : -1,
        look: looksOf[name] ?? { body: "man" },
        scale: SIZES[name],
        seed: i * 7,
      }),
    ]),
  );
  const boats = [1, -1].map((mirror) => ({ mirror, x: 0, y: 0, z: place.z, nose: 0, side: 0 }));
  const nets = [0, 1].map(() => ({ at: new Vector3(), close: new Vector3() }));
  return { place, people, boats, nets, splash: new Vector3(place.x - 0.62, place.top, place.z + 0.42) };
}

export const deckAt = (boat, along, out) => boat.y + DECK - along * boat.nose - out * boat.side;

const CLOTH_LIES = -0.17; // along the boat
export const clothPlace = (boat) => [
  boat.x - CLOTH_LIES * boat.mirror,
  deckAt(boat, CLOTH_LIES, 0.03),
  boat.z + 0.03,
];

function whereTheyLook(scene, person, target, out) {
  const { now, mirror } = person;
  const [who, part] = target.split(".");
  if (part) {
    const other = scene.people[who];
    if (part === "feet") {
      return out.copy(other.feet[0]).lerp(other.feet[1], 0.5);
    }
    return out.copy(part === "tip" ? other.pole.tip : other[part]);
  }
  const local = (forward, up, side) => out.set(mirror * side, up, forward).applyMatrix4(person.at);
  switch (target) {
    case "tip":
      return out.copy(person.pole.tip);
    case "pole":
      return local(0.25, now.hip[1] > 0.33 ? 0.3 : 0.05, 0.05);
    case "deck":
      return local(0.3, 0.02, 0);
    case "net":
      return local(0.55, 0.0, 0);
    case "heap": // where the cloth lies
      return out.set(...clothPlace(scene.boats[1]));
    case "sky":
      return out.set(person.head.x, person.head.y + 1.5, person.head.z + 0.5);
    case "far": // along the river
      return out.set(person.head.x - mirror * 0.5, person.head.y - 0.12, person.head.z + 1);
    case "player":
      return out.set(person.head.x, person.head.y + 0.3, person.head.z + 1);
    case "water":
      return out.set(person.head.x - mirror * 0.15, scene.place.top, person.head.z + 0.45);
    case "splash":
      return out.copy(scene.splash);
    default:
      return local(1, 0.6, 0);
  }
}

const EYES_MOVE = 0.17; // seconds
function turnTheirHeads(scene, second, work) {
  for (const name of NAMES) {
    const person = scene.people[name];
    const list = EYES[name];
    let i = list.length - 1;
    while (i > 0 && list[i].at > second) {
      i--;
    }
    whereTheyLook(scene, person, list[i].target, eyesOn);
    const share = i ? smooth((second - list[i].at) / EYES_MOVE) : 1;
    if (share < 1) {
      eyesOn.lerpVectors(whereTheyLook(scene, person, list[i - 1].target, eyesFrom), eyesOn, share);
    }
    const looks = work?.men[name].looks;
    if (looks?.much > 0) {
      eyesOn.lerp(whereTheyLook(scene, person, looks.at, eyesFrom), looks.much);
    }
    lookAt(person, eyesOn, person.now.eyes);
  }
}

function whatItTouches(scene, name, second) {
  const person = scene.people[name];
  let most = 0;
  for (const one of TOUCHES) {
    if (one.who !== name && !(one.who === "both" && !name.startsWith("mate"))) {
      continue;
    }
    const share =
      second < one.at
        ? smooth(1 - (one.at - second) / one.before)
        : 1 - smooth((second - one.until) / one.after);
    if (share <= most) {
      continue;
    }
    most = share;
    touch.touches = !!one.target;
    if (one.target) {
      const [who, part] = one.target.split(".");
      touch.at.copy(scene.people[who][part]);
      // The skin, not the middle of the body.
      eyesFrom.copy(person.chest).sub(touch.at).normalize();
      touch.at.addScaledVector(eyesFrom, 0.062);
    } else {
      const [along, high, out] = one.meets;
      const { x, z, top } = scene.place;
      touch.at.set(x - along, top + high + (name === "big" ? 0.009 : -0.009), z + out);
    }
  }
  person.now.aim = most;
  return most > 0 ? touch : null;
}

// Fingers close round a pole, or let it go, in this many seconds.
const TAKES = 0.22;
const takes = (second, at) => smooth((second - at) / TAKES);
const lets = (second, at) => 1 - smooth((second - at) / TAKES);
function howMuchPole(name, second) {
  if (name === "mateOfSmall") {
    return 1;
  }
  if (name === "mateOfBig") {
    return Math.max(lets(second, LEAVES_HIS_POLE), takes(second, TAKES_HIS_POLE));
  }
  const atWork = Math.min(takes(second, PICKS_UP[name]), lets(second, LAYS_DOWN[name] - TAKES));
  return name === "big" ? Math.min(atWork, lets(second, DROPS_POLE)) : atWork;
}

/** Everybody and everything at one second. `work` is what they do between two fights (boat-fight-work.js). */
export function sceneAt(scene, second, work = null) {
  const clock = scene.clock ?? second; // goes on when the work comes round again, for hair and cloth in the wind
  const { place, boats, people } = scene;
  const { apart } = BOATS.read(second, targets);
  boats.forEach((boat, i) => {
    let { nose, side, up, back } = readBoat(i, second);
    if (work) {
      for (const name of CREWS[i]) {
        nose += work.men[name].moved[0] * FEELS_NOSE;
        side += work.men[name].moved[1] * FEELS_SIDE;
      }
    }
    boat.x = place.x + boat.mirror * (apart - back);
    Object.assign(boat, { y: place.top + 0.045 + up, nose, side });
  });
  for (const [i, crew] of CREWS.entries()) {
    const boat = boats[i];
    crew.forEach((name, which) => {
      const person = people[name];
      person.tracks.read(work ? work.secondOf(name, second) : second, person.now);
      work?.change(name, person.now);
      person.has = howMuchPole(name, second);
      const along = which ? MATE : FIGHTER;
      const [forward, , out] = person.now.root;
      // Whoever is in the water goes up and down with the river, and not with the boat.
      const swims =
        name === "big"
          ? smooth((second - LEAVES_THE_BOAT) / 0.3) * (1 - smooth((second - ABOARD + 0.6) / 0.6))
          : 0;
      const deck = lerp(deckAt(boat, along + forward, out), place.top + 0.045 + DECK, swims);
      const level = (ahead, aside) => (-ahead * boat.nose - aside * boat.side) * (1 - swims);
      // They lean against the boat to stay upright.
      person.now.lean -= boat.side * 0.55 * (1 - swims);
      person.now.bend -= boat.nose * 0.5 * (1 - swims);
      placeBody(person, clock * 3, boat.x - boat.mirror * along, deck, place.z, level);
    });
  }
  turnTheirHeads(scene, second, work);
  // Once more, with their heads turned, and then the arms.
  for (const name of NAMES) {
    placePole(people[name], whatItTouches(scene, name, second));
  }
  // Their nets lie in the water on the player's side.
  for (const [i, name] of ["small", "big"].entries()) {
    const { at, close } = scene.nets[i];
    const { rope } = people[name].now;
    const drifts = Math.sin((second / WORK_LASTS + i * 0.4) * Math.PI * 2) * 0.012;
    at.set(
      boats[i].x - boats[i].mirror * 0.33,
      place.top + 0.012,
      place.z + 0.64 + drifts - netComes(work ? work.secondOf(name, second) : second) * rope * 0.045,
    );
    holdRope(people[name], at, close);
  }
  return scene;
}
