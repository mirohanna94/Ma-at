// Whoever stands in the merchants' boat: every load is on the deck, in somebody's hands or on the way between two pairs of them.
import assert from "node:assert/strict";
import test from "node:test";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const { boatman } = await import("../src/movement/boatman.js");
const { tripsOf } = await import("../src/movement/one-by-one.js");

const COUNT = 8;
const LANE = 0.27;
const slot = (n) => (1.5 - (n % 4)) * LANE;
const aboard = {
  spot: (along, across, high) => [along, across - 1, high],
  up: (x, z, high) => high,
  slot,
  lies: (n) => [slot(n), -1.17, Math.floor(n / 4) * 0.13],
  faces: 0,
  lane: 0.17,
  raise: 0.1,
  rests: [-0.84, 0],
};
const inTheYard = (n) => [slot(n), 9, 0.02];
const onTheLanding = (n) => [slot(n), -0.42];
const tripsWith = (unloads, people) =>
  tripsOf({
    count: COUNT,
    people,
    from: unloads ? aboard.lies : inTheYard,
    to: unloads ? inTheYard : aboard.lies,
    stands: { [unloads ? "from" : "to"]: onTheLanding },
    setsOff: (person) => person * 2.1 + Math.floor(person / 4) * 2.6,
  });

for (const unloads of [true, false]) {
  for (const people of [3, 8]) {
    test(`Nothing jumps while ${people} people ${unloads ? "empty" : "fill"} the boat`, () => {
      const trips = tripsWith(unloads, people);
      const ends = Math.max(...trips.map(({ free }) => free)) + 5;
      const at = (now) => {
        const man = boatman(now, trips, unloads, aboard, 1);
        return trips.map((_, n) => man.thingAt(n));
      };
      const step = 0.02;
      let before = at(0);
      for (let now = step; now < ends; now += step) {
        const places = at(now);
        places.forEach((place, n) => {
          const far = Math.hypot(...[0, 1, 2].map((i) => place[i] - before[n][i]));
          assert.ok(far < 0.12, `thing ${n} jumps ${far.toFixed(2)} after ${now.toFixed(2)} seconds`);
        });
        before = places;
      }
    });

    test(`He is ready for each of ${people} people who ${unloads ? "fetch" : "bring"} something`, () => {
      const trips = tripsWith(unloads, people);
      trips.forEach((trip, n) => {
        const meets = unloads ? trip.picks : trip.puts;
        const [x, z, high] = boatman(meets, trips, unloads, aboard, 1).thingAt(n);
        assert.ok(
          Math.hypot(x - slot(n), z - (-0.83 + 0.2)) < 0.02,
          `thing ${n} isn't held out to the landing`,
        );
        assert.ok(high > 0.4);
      });
    });
  }
}
