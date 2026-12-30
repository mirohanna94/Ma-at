// The fight between two boats is placed by hand, so what has to meet is measured here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Vector3 } from "three";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { bodies } = await import("../src/art/people-bodies.js");
const { loadRecordings } = await import("../src/movement/recordings.js");
const { BEATS, CLOTH_DROPPED, CLOTH_FOUND, HIT, LASTS, PASSES, SWEEPS, WORK_LASTS, when } =
  await import("../src/daily-life/boat-fight-script.js");
const { clothPlace, DECK, makeScene, sceneAt } = await import("../src/daily-life/boat-fight-scene.js");
const { clothOf } = await import("../src/daily-life/boat-fight-cloth.js");
const { makeWork } = await import("../src/daily-life/boat-fight-work.js");
const { makeWater } = await import("../src/daily-life/boat-fight-water.js");

const file = (name) => readFileSync(new URL(`../src/assets/people/${name}`, import.meta.url));
Object.assign(bodies, JSON.parse(file("shapes.json")).bodies);
loadRecordings({ moves: new Uint8Array(file("moves.bin")), movesList: JSON.parse(file("moves.json")) });

const scene = makeScene({ x: 0, z: 0, top: 0, water: 0.08 });
const { big, small } = scene.people;
const NAMES = Object.keys(scene.people);

// How far a place is from a pole.
function fromPole(place, { end, tip }) {
  const long = tip.clone().sub(end);
  const share = Math.min(1, Math.max(0, place.clone().sub(end).dot(long) / long.lengthSq()));
  return place.distanceTo(end.clone().addScaledVector(long, share));
}
// The closest a pole comes around a moment, and how much higher it is there.
function closest(at, pole, parts) {
  let best = { far: 9 };
  for (let second = at - 0.15; second <= at + 0.15; second += 0.005) {
    sceneAt(scene, second);
    for (const part of parts()) {
      const far = fromPole(part, pole);
      if (far < best.far) {
        best = { far, second, above: pole.tip.y - part.y };
      }
    }
  }
  return best;
}

test("the swing goes just over the head of the one who ducks", () => {
  const { far, above } = closest(PASSES, big.pole, () => [small.head]);
  assert.ok(above > 0, "it goes over");
  assert.ok(far > 0.1 && far < 0.19, `${far} from the middle of his head`);
  sceneAt(scene, PASSES);
  const ducked = small.head.y;
  sceneAt(scene, when("windUp", 0));
  assert.ok(small.head.y - ducked > 0.12, "without the duck it would have hit him");
});

test("the low sweep goes under the feet of the one who jumps, and over his boat", () => {
  const { far, above } = closest(SWEEPS, big.pole, () => small.feet);
  assert.ok(above < 0, "it goes under");
  assert.ok(far > 0.06 && far < 0.2, `${far} from his feet`);
  sceneAt(scene, SWEEPS);
  assert.ok(big.pole.tip.y > scene.boats[0].y + DECK + 0.02, "over the deck");
});

test("the last thrust touches his chest", () => {
  sceneAt(scene, HIT);
  const far = big.chest.distanceTo(small.pole.tip);
  assert.ok(far > 0.03 && far < 0.09, `${far} from the middle of his chest`);
});

const placesAt = (second) => {
  sceneAt(scene, second);
  return Object.fromEntries(
    NAMES.flatMap((name) => {
      const { head, chest, belly, feet, hands, at } = scene.people[name];
      const all = [head, chest, belly, ...feet, ...hands.map((hand) => hand.clone().applyMatrix4(at))];
      return all.map((place, i) => [name + i, place.clone()]);
    }),
  );
};

test("nobody jumps from one picture to the next, and the end is like the beginning", () => {
  const FASTEST = 7.5; // in a second, on the map: a swinging hand
  let before = placesAt(0);
  for (let second = 1 / 60; second < LASTS + WORK_LASTS; second += 1 / 60) {
    const now = placesAt(second);
    for (const [part, place] of Object.entries(now)) {
      const far = place.distanceTo(before[part]);
      if (part.startsWith("big") && second > when("under") && second < when("up")) {
        continue; // Nobody sees him there.
      }
      assert.ok(Number.isFinite(far) && far * 60 < FASTEST, `${part} goes ${far * 60} a second at ${second}`);
    }
    before = now;
  }
  for (const late of [0, 0.5, 1]) {
    const [first, last] = [placesAt(late), placesAt(LASTS + late)];
    for (const part in first) {
      assert.ok(first[part].distanceTo(last[part]) < 0.016, `${part} is elsewhere after ${late}`);
    }
  }
});

test("every beat has its number and its words, one after the other", () => {
  BEATS.forEach(({ number, at, lasts, what }, i) => {
    assert.equal(number, i + 1);
    assert.ok(what && lasts > 0);
    assert.ok(Math.abs(at + lasts - (BEATS[i + 1]?.at ?? LASTS)) < 1e-6);
  });
});

test("every drop comes from somewhere, and falls down again", () => {
  const { drops, rings } = makeWater(scene);
  assert.ok(drops.length > 300 && rings.length > 10);
  for (const drop of drops) {
    assert.ok(Object.values(drop).every(Number.isFinite) && drop.lasts > 0);
  }
});

test("sailing boats wait for the fight, but one that is in front of it sails on", async () => {
  const { mayGoOn, nobodyInTheWay, showAt, showIsOver } = await import("../src/movement/river-shows.js");
  showAt("fight", 0);
  let x = -12;
  for (let i = 0; i < 6000; i++) {
    x += 0.02 * mayGoOn(0, x, 1);
  }
  assert.ok(x < -4.5 && x > -6, `it waits at ${x}`);
  assert.ok(nobodyInTheWay(0));
  assert.equal(mayGoOn(1, -1, 1), 1);
  assert.equal(mayGoOn(1, -12, -1), 1);
  assert.ok(!nobodyInTheWay(-12));
  showIsOver("fight");
  assert.equal(mayGoOn(0, x, 1), 1);
});

test("the cloth goes round the one who dries himself, and lies in the boat before and after", () => {
  const cloth = clothOf(scene);
  const points = new Float32Array(23 * 12 * 3);
  const place = new Vector3();
  const nearest = (to) => {
    let far = 9;
    for (let i = 0; i < points.length; i += 3) {
      far = Math.min(far, place.fromArray(points, i).distanceTo(to));
    }
    return far;
  };
  const seen = (second) => {
    sceneAt(scene, second);
    cloth.read(scene, second, points);
    assert.ok(points.every(Number.isFinite), `nothing is lost at ${second}`);
    const low = [0, 1, 2].map((way) => Math.min(...points.filter((_, i) => i % 3 === way)));
    const high = [0, 1, 2].map((way) => Math.max(...points.filter((_, i) => i % 3 === way)));
    return high.map((most, way) => most - low[way]);
  };
  for (let second = CLOTH_FOUND - 0.1; second < CLOTH_DROPPED + 1; second += 0.05) {
    assert.ok(Math.max(...seen(second)) < 0.55, `it isn't stretched at ${second}`);
  }
  seen(when("dries", 1.2));
  const crown = big.head.clone();
  assert.ok(nearest(crown) < 0.09, "over his head");
  for (const hand of big.hands) {
    assert.ok(nearest(hand.clone().applyMatrix4(big.at)) < 0.03, "in his hands");
  }
  seen(when("dries", 2.2));
  assert.ok(nearest(big.neck) < 0.12, "round his neck");
  // He throws it: it's in one hand that moves the way it will fly.
  const backHand = () => big.hands[1].clone().applyMatrix4(big.at);
  seen(CLOTH_DROPPED - 0.08);
  const before = backHand();
  seen(CLOTH_DROPPED - 0.01);
  const lands = new Vector3(...clothPlace(scene.boats[1]));
  assert.ok(nearest(backHand()) < 0.03, "in the hand that throws");
  assert.ok(before.x - backHand().x > 0.05 && lands.x < backHand().x, "the hand throws it to where it lands");
  seen(CLOTH_DROPPED + 0.4);
  assert.ok(nearest(lands) < 0.12, "and there it lies");
  assert.ok(seen(CLOTH_FOUND - 0.1)[1] < 0.12, "it lies there before");
  assert.ok(seen(CLOTH_DROPPED + 1)[1] < 0.12, "and after");
});

// Numbers that look like chance and are the same every time.
const chanceFrom = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
test("their work never comes round again, nobody jumps, and they get in step for a fight", () => {
  const work = makeWork(chanceFrom(7));
  const [step, calledAt] = [1 / 30, 170];
  let second = LASTS;
  let [before, readyAt] = [null, 0];
  const rounds = [];
  const busy = new Set();
  for (let passed = 0; passed < 185 && !readyAt; passed += step) {
    work.goOn(step, passed > calledAt);
    second += step;
    if (second >= LASTS + WORK_LASTS) {
      readyAt = work.inStep() && passed > calledAt ? passed : 0;
      second -= readyAt ? LASTS + WORK_LASTS : WORK_LASTS;
      rounds.push(before);
    }
    sceneAt(scene, second, readyAt ? null : work);
    const now = Object.fromEntries(
      NAMES.flatMap((name) => {
        const { head, belly, hands, at } = scene.people[name];
        const all = [head, belly, ...hands.map((hand) => hand.clone().applyMatrix4(at))];
        return all.map((place, i) => [name + i, place.clone()]);
      }),
    );
    for (const part in before ?? {}) {
      const far = now[part].distanceTo(before[part]) / step;
      assert.ok(Number.isFinite(far) && far < 3.5, `${part} goes ${far} a second after ${passed}`);
    }
    before = now;
    NAMES.forEach((name) => work.men[name].moment && busy.add(work.men[name].moment));
  }
  assert.ok(readyAt > calledAt, "they get ready to fight");
  assert.ok(busy.size >= 8, `${busy.size} different moments`);
  // The same second of two rounds is never the same picture.
  rounds.slice(1, 30).forEach((one, i) => {
    rounds.slice(1, i + 1).forEach((other) => {
      const most = Math.max(...Object.keys(one).map((part) => one[part].distanceTo(other[part])));
      assert.ok(most > 0.02, `rounds are alike: ${most}`);
    });
  });
});

test("there is one fight in a season, and the next one is somewhere else", async () => {
  const { mayFight } = await import("../src/daily-life/boat-fight.js");
  const last = [];
  for (let season = 0; season < 40; season++) {
    const places = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((index) => mayFight(index, season, last));
    assert.ok(places.length >= 6);
    assert.ok(last.slice(0, 3).every((one) => !places.includes(one.index)));
    last.unshift({ index: places[0], season });
    assert.ok(!mayFight(8, season, last), "one in a season");
  }
});
