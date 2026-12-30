// Two reed boats meet on the flooded fields, and the men in front fight with long poles, as in the tombs of the Old
// Kingdom. It goes on until the big one is in the water. His mate laughs at him, pulls him out, he dries himself off, and they
// all go back to work until the next month. What happens is in boat-fight-script.js, second by second.
import { Vector3 } from "three";
import { cityModels } from "../art/city-models.js";
import { cityCovers } from "../art/great-city.js";
import { putThing } from "../art/river-life-models.js";
import { drawScene } from "../art/small-scenes.js";
import { waterSurface } from "../art/water.js";
import { clamp, TAU } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { BANK_SPOTS } from "../map/river-life-spots.js";
import { fieldEdge } from "../map/river-shape.js";
import { calm } from "../movement/calm.js";
import { reachOfView, view } from "../movement/camera.js";
import { drawKeyedPerson, heldPole } from "../movement/keyed-people.js";
import { workerLook } from "../movement/looks.js";
import { workAt } from "../movement/river-clock.js";
import { berth, clearBerths, roomAtTheBank } from "../movement/river-traffic.js";
import { nobodyInTheWay, showAt, showIsOver } from "../movement/river-shows.js";
import { waterTop } from "../movement/river-people.js";
import { state } from "../rules/state.js";
import {
  BEATS,
  BOATS,
  CLOTH_CAUGHT,
  CLOTH_DROPPED,
  CLOTH_FOUND,
  CLOTH_THROWN,
  DROPS_POLE,
  LASTS,
  POLE_FOUND,
  POLE_GIVEN,
  when,
  WORK_LASTS,
  handOnTheRope,
} from "./boat-fight-script.js";
import { CANOE, deckAt, makeScene, sceneAt, smooth } from "./boat-fight-scene.js";
import { drawWater, makeWater } from "./boat-fight-water.js";
import { ARRIVES } from "./goods-boat.js";
import { treesBefore, treesNear } from "./places.js";

// Clear of the dock, and of the fishermen, who drift up and down beside their own place on the bank.
const PLACES = [-3.3, 3.9, -4.4, 5, -5.5, 6.1, -2.8, -6.6, 7.2, -7.7, 8.3, -8.8, 9.4];
const FROM_THE_HOUSES = 0.1;
const ROOM = 2.9;
const HALF_AS_LONG = 1.5;
const FROM_A_CITY = 2.6;
const RISEN = 0.03;
const known = new Map();
export function boatFightAt(index) {
  const { x, z } = cityModels[index];
  const key = x + "." + state.turn;
  if (known.get(index)?.key === key) {
    return known.get(index).place;
  }
  const side = z > riverZ(x) ? 1 : -1;
  // Not on top of the boats that are tied up there.
  const name = "boat fight " + index;
  const places = PLACES.map((along) => roomAtTheBank(name, x + along, side, HALF_AS_LONG, 1.2))
    .filter((middle) => middle !== null)
    .filter(
      (middle) =>
        !BANK_SPOTS.some((spot) => spot.side === side && Math.abs(spot.x + 0.9 - middle) < ROOM) &&
        !cityModels.some(
          (city) => (city.z > riverZ(city.x) ? 1 : -1) === side && Math.abs(city.x - middle) < FROM_A_CITY,
        ),
    )
    .map((middle) => {
      const place = { x: middle, z: riverZ(middle) + side * (fieldEdge(middle) - 0.75), side };
      const hidden = treesBefore({ ...place, halfWide: 1.4, halfDeep: 0.3 }, treesNear(place.x, place.z));
      return { ...place, hidden };
    })
    .filter(({ x: placeX, z: placeZ }) => !cityCovers(placeX, placeZ, FROM_THE_HOUSES))
    .sort((one, other) => one.hidden - other.hidden);
  known.set(index, { key, place: places[0] ?? null });
  clearBerths(name);
  if (places[0]) {
    berth(name, { x: places[0].x, side, half: HALF_AS_LONG, wide: 0.6, stays: true, far: 0 });
  }
  return places[0] ?? null;
}

// ---- When ----

const fights = new Map();

// The fight begins when somebody looks, so that nobody comes too late for it. There's one every month, once the goods boats
// have sailed past. Until then, and when it's over, they are at work, round and round.
function fightOf(index, place, time) {
  const { season, month, age } = workAt(place.x);
  const key = [season, month].join();
  let fight = fights.get(index);
  const working = !fight || fight.seconds >= LASTS;
  if (fight?.key !== key && working) {
    fight = { ...fight, key, fought: false, seconds: LASTS, was: time, speed: 1 };
    fights.set(index, fight);
  }
  if (fight.x !== place.x) {
    Object.assign(fight, { x: place.x, scene: makeScene({ ...place }, LOOKS), water: null });
  }
  // The flood sways a little in every frame. The boats go up and down with it.
  Object.assign(fight.scene.place, { top: waterTop(), water: waterSurface() });
  const passed = clamp(time - fight.was, 0, 0.25);
  fight.was = time;
  fight.seconds += passed * fight.speed;
  const seen = view.d < 32 && Math.abs(place.x - view.x) < Math.max(3, reachOfView() * 0.9);
  const wanted = seen && calm.value < 0.1 && age > ARRIVES + 1 && !fight.fought;
  const begins = wanted && nobodyInTheWay(place.x);
  if (seen && (wanted || fight.repeats || fight.seconds < LASTS)) {
    showAt(index, place.x);
  } else {
    showIsOver(index);
  }
  if (fight.seconds >= LASTS + WORK_LASTS) {
    // The work and the first moments of the fight are the same, so here one can go on as the other.
    fight.seconds -= begins || fight.repeats ? LASTS + WORK_LASTS : WORK_LASTS;
    fight.fought ||= begins;
  }
  // Working out every drop takes a while, so it is only done for a fight, and again only if the river has really risen.
  if (fight.seconds < LASTS && !(Math.abs(fight.wetAt - waterSurface()) < RISEN && fight.water)) {
    Object.assign(fight, { water: makeWater(fight.scene), wetAt: waterSurface() });
  }
  return fight;
}

/** For test copies: the fight of a city, whose `seconds` and `speed` may be changed, and what each beat is. */
export const theFight = (index) => fights.get(index);
export { BEATS, LASTS };

// ---- Drawing ----

const MANY = 256; // looks, in looks.js
function find(wanted) {
  for (let number = 0; number < MANY; number++) {
    const look = workerLook(number, "mine");
    if (
      wanted(
        look,
        look.wears.map(({ part }) => part.split(".")[1]),
      )
    ) {
      return look;
    }
  }
  return workerLook(1);
}
// So that nobody mixes them up from far off: a heavy man with a bald or shaven head, and a slim one with curls and a red ribbon.
const LOOKS = {
  big: find((look, wears) => look.build > 0.45 && !wears.includes("bald") && wears.length === 1),
  small: find((look, wears) => look.build < 0 && wears.includes("ribbon")),
  mateOfBig: find((look, wears) => wears.includes("headcloth") && Math.abs(look.build) < 0.4),
  mateOfSmall: find(
    (look, wears) => wears.includes("curls") && !wears.includes("ribbon") && Math.abs(look.build) < 0.4,
  ),
};

const middle = new Vector3();
const way = new Vector3();
const end = new Vector3();
function putPole(at, along) {
  putThing(
    "restingPole",
    at.x,
    at.y,
    at.z,
    Math.atan2(-along.z, along.x),
    1,
    0,
    Math.asin(clamp(along.y, -1, 1)),
  );
}

// While somebody takes a pole or lets it go, it's on its way between its own place and their hands.
const [held, heldWay] = [new Vector3(), new Vector3()];
function putLoosePole(person, at, along) {
  if (person.has > 0) {
    heldPole(person, held, heldWay);
    at.lerp(held, person.has);
    along.lerp(heldWay.multiplyScalar(heldWay.dot(along) < 0 ? -1 : 1), person.has).normalize();
  }
  putPole(at, along);
}

// Where a pole lies when nobody has it.
function lyingPole(boat) {
  const { mirror } = boat;
  way.set(-mirror, 0, 0.05).normalize();
  way.y = -boat.nose;
  middle.set(boat.x - mirror * 0.02, deckAt(boat, 0.02, -0.03) + 0.008, boat.z - 0.03);
}

const [was, fellFrom] = [new Vector3(), new Vector3()];
const fromHand = new Vector3();
function drawLoosePoles(scene, second) {
  const { people, boats } = scene;
  for (const name of ["small", "big"]) {
    if (people[name].has === 1) {
      continue;
    }
    const boat = boats[name === "big" ? 1 : 0];
    lyingPole(boat);
    if (name === "big" && second > DROPS_POLE && second < LASTS - 6) {
      const since = second - DROPS_POLE;
      if (second > POLE_FOUND) {
        // His mate stands it up, and holds it out to him.
        const up = smooth((second - POLE_FOUND) / 0.45);
        const mate = people.mateOfBig;
        fromHand.copy(mate.hands[0]).applyMatrix4(mate.at);
        end.set(0.12, 1, 0.05).normalize();
        way.lerp(end, up).normalize();
        middle.lerp(fromHand.addScaledVector(way, 0.08), Math.min(1, up * 3));
      } else if (since < 0.75) {
        // It slides out of his hands, falls over, jumps once, and lies still.
        const share = clamp(since / 0.42, 0, 1);
        const jump = since > 0.42 ? Math.sin(((since - 0.42) / 0.33) * Math.PI) * 0.035 : 0;
        const { mirror } = boat;
        was.set(-mirror * 0.45, 0.85, -0.1).normalize();
        fellFrom.set(boat.x - mirror * 0.42, middle.y + 0.42, boat.z + 0.02);
        way.lerpVectors(was, end.copy(way), share * share).normalize();
        middle.lerpVectors(fellFrom, end.copy(middle), share * share);
        middle.y += jump;
      }
    }
    putLoosePole(people[name], middle, way);
  }
  if (people.mateOfBig.has < 1) {
    // It stays in the mud where he left it.
    const boat = boats[1];
    middle.set(scene.place.x - boatApart(second) - 0.2, scene.place.top + 0.3, boat.z + 0.14);
    putLoosePole(people.mateOfBig, middle, way.set(0.06 + boat.side * 0.1, 1, 0.03).normalize());
  }
}
const apartNow = {};
const boatApart = (second) => BOATS.read(second, apartNow).apart;

function drawCloth(scene, second) {
  const { mateOfBig: mate, big } = scene.people;
  const boat = scene.boats[1];
  const lies = (out) => out.set(boat.x - 0.17, deckAt(boat, -0.17, 0.03) + 0.012, boat.z + 0.03);
  let [turn, tilt] = [0.4, 0];
  if (second < CLOTH_FOUND || second > CLOTH_DROPPED + 0.45) {
    lies(middle);
  } else if (second < CLOTH_THROWN) {
    lies(middle).lerp(inHand(mate, 1, end), smooth((second - CLOTH_FOUND) / 0.15));
    tilt = 1.1;
  } else if (second < CLOTH_CAUGHT) {
    const share = (second - CLOTH_THROWN) / (CLOTH_CAUGHT - CLOTH_THROWN);
    inHand(mate, 1, middle).lerp(inHand(big, 0, end).lerp(inHand(big, 1, was), 0.5), share);
    middle.y += Math.sin(share * Math.PI) * 0.13;
    turn = share * 5;
    tilt = 1.1 + share * 4;
  } else if (second < CLOTH_DROPPED) {
    inHand(big, 0, middle).lerp(inHand(big, 1, end), 0.5);
    tilt = 1.1;
  } else {
    const share = (second - CLOTH_DROPPED) / 0.45;
    inHand(big, 0, middle)
      .lerp(inHand(big, 1, end), 0.5)
      .lerp(lies(end), smooth(share));
    middle.y += Math.sin(share * Math.PI) * 0.12;
    tilt = 1.1 * (1 - share);
  }
  putThing("dryingCloth", middle.x, middle.y, middle.z, turn, 1, tilt);
}

const inHand = (person, which, out) => out.copy(person.hands[which]).applyMatrix4(person.at);

// A rope goes from each net to the hand that pulls, on to the other hand, and the rest of it lies in the boat.
function drawNets(scene, second) {
  for (const [i, name] of ["small", "big"].entries()) {
    const person = scene.people[name];
    const boat = scene.boats[i];
    const { at, close } = scene.nets[i];
    const { rope } = person.now;
    putThing("net", at.x, at.y, at.z, Math.PI / 2 + 0.12 * boat.mirror, 0.7);
    end.set(at.x, at.y + 0.008, at.z - 0.06);
    was.set(boat.x - boat.mirror * 0.36, deckAt(boat, 0.36, 0.1) + 0.02, boat.z + 0.1);
    inHand(person, handOnTheRope(second), middle);
    middle.lerpVectors(was, middle, rope);
    drawRope(middle, end);
    if (rope > 0.01) {
      close.lerpVectors(was, close, rope);
      drawRope(close, middle);
      end.set(was.x - boat.mirror * 0.07, was.y - 0.012, was.z - 0.08);
      drawRope(close, end);
    }
  }
}
function drawRope(from, to) {
  way.subVectors(to, from);
  const long = Math.max(way.length(), 1e-4);
  way.divideScalar(long);
  putThing("thinRope", from.x, from.y, from.z, Math.atan2(-way.z, way.x), [long, 1, 1], 0, Math.asin(way.y));
}

function drawFight(scene, water, second) {
  for (const boat of scene.boats) {
    putThing("canoe", boat.x, boat.y, boat.z, Math.PI / 2, CANOE, -boat.mirror * boat.nose, boat.side);
  }
  for (const name in scene.people) {
    const person = scene.people[name];
    if (person.head.y > scene.place.top - 0.15) {
      drawKeyedPerson(person, second * 3);
    }
  }
  drawLoosePoles(scene, second);
  drawCloth(scene, second);
  drawNets(scene, second);
  if (water) {
    drawWater(water, second, scene);
  }
}

export function animateBoatFight(index, time) {
  const place = boatFightAt(index);
  if (!place) {
    return;
  }
  const fight = fightOf(index, place, time);
  const { seconds } = fight;
  sceneAt(fight.scene, seconds);
  drawScene(place, () => drawFight(fight.scene, fight.water, seconds));
}
