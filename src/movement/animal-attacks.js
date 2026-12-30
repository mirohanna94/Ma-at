// Wild animals that come after people. First they gather where they can be seen: crocodiles swim round a fishing boat, hippos lie
// in the water in front of the barley, hyenas walk up and down at the edge of the fields, and lions go round a mine or a city.
// If nobody stops them, they strike, again and again for as long as the season lasts (attacks/river.js and attacks/land.js).
// With soldiers a row of spears stands in between. They come out of the desert or the river, and go back there when it's over.
import { cityModels } from "../art/city-models.js";
import { coveredByCity, grownCities } from "../art/great-city.js";
import { drawScene, drawSmall, inTheScene } from "../art/small-scenes.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { fieldFor, LONG } from "../map/attack-fields.js";
import { CITY_SPOTS, riverZ, WORK_SPOTS } from "../map/geography.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { beastsNow, gatherings } from "../rules/animal-attacks.js";
import { state } from "../rules/state.js";
import { LAND_ROUND, landScene } from "./attacks/land.js";
import { RIVER_ROUND, riverScene } from "./attacks/river.js";
import { passes } from "./river-traffic.js";
import { clearBank } from "./bank-work.js";
import { waterEdge } from "./river-edge.js";
import { HUNT_ON_LAND } from "./attacks/hunt-on-land.js";
import { HUNT_ON_WATER } from "./attacks/hunt-on-water.js";
import { drawWalking, landShows, waterTop } from "./river-people.js";
import { glide, stepping, stroll } from "./wild-steps.js";

const NUMBERS = 9100; // the first of the numbers that tell these people apart
const COMES = 0.16; // how fast they come and go: about six seconds
const QUIET = 9; // seconds at the start of each round in which nothing happens yet
const FLOATS = 0.222; // how much of a hippo is under water
// The first two are those that strike. `waits` is how far from people they stay before that.
const PACKS = {
  hippo: {
    kind: "hippo",
    kinds: ["hippo", "hippo", "hippo"],
    sizes: [1.45, 1.25, 1.2],
    stride: 0.42,
    waits: 2.3,
    job: "hoe",
  },
  hyena: {
    kind: "hyena",
    kinds: ["hyena", "hyena", "hyena", "hyena", "hyena"],
    sizes: [1.3, 1.2, 1.15, 1.2, 1.1],
    stride: 0.24,
    waits: 2.7,
    job: "winnow",
    aside: true,
    room: 0.6,
    carries: "basket",
  },
  lion: {
    kind: "lion",
    kinds: ["lioness", "lioness", "lion", "lioness"],
    sizes: [1.35, 1.3, 1.45, 1.3],
    stride: 0.32,
    waits: 2.2,
    pace: 0.42,
    job: "shadeEyes",
    carries: "waterYoke",
  },
};
const packOf = (kind) => PACKS[kind] ?? PACKS.lion;
const smooth = (share) => share * share * (3 - 2 * share);

// ---- Round a city or a camp ----

// From the river on one side of a city, however far it has spread, round the back to the river on the other side, where they
// turn.
const OUTSIDE = 0.75; // from the last houses
const BESIDE_THE_RIVER = 0.9;
const known = new Map();
function wayRoundCity(city) {
  const { size, goal } = grownCities[city];
  const key = [cityModels[city].x, Math.max(size, goal).toFixed(2)].join();
  if (known.get(city)?.key === key) {
    return known.get(city).way;
  }
  const { x } = cityModels[city];
  const out = Math.sign(cityModels[city].z - riverZ(x)) || CITY_SPOTS[city].s;
  const middle = riverZ(x) + out * (fieldEdge(x) + 1.6);
  const STEPS = 20;
  const corners = Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = Math.PI * (-0.08 + (1.16 * i) / STEPS);
    const [ahead, away] = [-Math.cos(angle), Math.sin(angle) * out];
    let far = 1.6;
    for (let reach = far; reach < 26; reach += 0.25) {
      if (coveredByCity(city, x + ahead * reach, middle + away * reach)) {
        far = reach;
      }
    }
    const at = x + ahead * (far + OUTSIDE);
    const inland = out * (middle + away * (far + OUTSIDE) - riverZ(at));
    return [at, riverZ(at) + out * Math.max(fieldEdge(at) + BESIDE_THE_RIVER, inland)];
  });
  const way = { x, z: middle, out, corners };
  known.set(city, { key, way });
  return way;
}
// Around a camp in the desert they go all the way.
function wayRound({ kind, place, city }) {
  if (kind === "walls") {
    return { ...wayRoundCity(city), closed: false };
  }
  const [x, z] = WORK_SPOTS[place];
  const out = Math.sign(z - riverZ(x));
  const corners = Array.from({ length: 13 }, (_, i) => [
    x + Math.cos((i / 12) * TAU) * 3.4,
    z + Math.sin((i / 12) * TAU) * 2.7,
  ]);
  return { x, z, out, closed: true, corners };
}

function along({ corners, closed }, far) {
  const sides = corners.slice(1).map((to, i) => Math.hypot(to[0] - corners[i][0], to[1] - corners[i][1]));
  const length = sides.reduce((sum, side) => sum + side, 0);
  const round = ((far % (closed ? length : length * 2)) + length * 2) % (closed ? length : length * 2);
  const back = round > length;
  let left = back ? length * 2 - round : round;
  let side = 0;
  while (side < sides.length - 1 && left > sides[side]) {
    left -= sides[side++];
  }
  const share = clamp(left / (sides[side] || 1), 0, 1);
  return [
    lerp(corners[side][0], corners[side + 1][0], share),
    lerp(corners[side][1], corners[side + 1][1], share),
  ];
}

// They go in a row, one behind the other, and now and then one stops and looks at the wall.
function caughtAt(attack) {
  // Whoever still has to go out, for water or for wood, is caught just outside, on the way that they go round.
  const way = wayRound(attack);
  return attack.kind === "walls"
    ? { spot: [way.corners[2][0], way.corners[2][1] - way.out * 0.3], out: [-1, 0] }
    : { spot: [way.x + 1.9, way.z + way.out * 1.6], out: [Math.SQRT1_2, way.out * Math.SQRT1_2] };
}
function circle(attack, scene) {
  const { here, met, time } = scene;
  const pack = PACKS.lion;
  const way = wayRound(attack);
  const outward = 1 + met * 0.32;
  const placeAt = (far) => {
    const [x, z] = along(way, far);
    // Rounded off at the corners, by taking the middle of where it has been and where it will be.
    const [nextX, nextZ] = along(way, far + 0.7);
    return [
      way.x + ((x + nextX) / 2 - way.x) * outward,
      way.z +
        ((z + nextZ) / 2 - way.z) * ((z - way.z) * way.out > 0 ? outward : 1) +
        (1 - here) * way.out * 9,
    ];
  };
  const idle = (i) => {
    const far = time * pack.pace - i * 1.25 + 100;
    const [x, z] = placeAt(far);
    const [toX, toZ] = placeAt(far + 0.15);
    return {
      x,
      z,
      turn: -Math.atan2(toZ - z, toX - x),
      ...stepping(far, pack.stride),
      neck: -0.12 + Math.sin(time * 0.6 + i * 2) * 0.12,
      jaw: clamp(Math.sin(time * 0.9 + i * 2.4) * 5 - 4, 0, 1) * 0.5,
      swish: Math.sin(time * 1.7 + i) * 0.4,
    };
  };
  const walls = attack.kind === "walls";
  const { spot, out } = caughtAt(attack);
  const caught = walls ? { ...pack, narrow: 0.3, room: 1 } : pack;
  drawScene({ x: spot[0], z: spot[1] }, () =>
    landScene(
      { spot, out },
      caught,
      // They go round the whole city, and only what happens at one place is drawn smaller around that place.
      (i) => {
        const beast = idle(i);
        const [x, z] = inTheScene([beast.x, beast.z]);
        return { ...beast, x, z };
      },
      { ...scene, met: 0, people: met < 0.5 },
    ),
  );
  if (met > 0.02 && here > 0.3) {
    // The soldiers walk the same way, closer in, and look outward.
    for (let i = 0; i < (walls ? 12 : 6); i++) {
      const far = time * 0.3 + i * (walls ? 4 : 3) + 50;
      const [x, z] = along(way, far);
      const [toX, toZ] = along(way, far + 0.12);
      const inward = 0.97;
      drawSmall(() =>
        drawWalking(
          way.x + (x - way.x) * inward,
          way.z + (z - way.z) * inward,
          Math.atan2(toX - x, toZ - z),
          far,
          NUMBERS + i,
          { load: "spear", size: met },
        ),
      );
    }
  }
}

// ---- In the fields ----

// Hippos lie in the river and look at the barley. Hyenas walk up and down where the desert begins.
const peopleAt = ({ kind }, x) =>
  kind === "hippo" ? waterEdge(x) + 1.05 : Math.max(3.1, waterEdge(x) + 1.2); // with room behind them, so that nobody stands in the river
function whereItHappens(attack) {
  const { x, side } = fieldFor(attack.place);
  // Hippos come out of the water, so the scene shrinks around the bank.
  const away = attack.kind === "hippo" ? riverHalfWidth(x) : peopleAt(attack, x);
  return { x, z: riverZ(x) + side * away };
}
function field(attack, scene) {
  const { x, side } = fieldFor(attack.place);
  const { here, met, time } = scene;
  const pack = packOf(attack.kind);
  const away = (1 - here) * 3.5 + met * 1.1;
  if (attack.kind === "hippo") {
    const people = peopleAt(attack, x);
    const idle = (i) => {
      const along = [-1.2, 0, 1.25][i] + Math.sin(time * 0.13 + i * 2) * 0.2;
      const z = riverZ(x + along) + side * (riverHalfWidth(x) - 0.35 - (i % 2) * 0.25 - away);
      const yawn = Math.max(0, Math.sin(time * 0.35 + i * 2.1) * 4 - 3);
      return {
        x: x + along,
        z,
        y: waterTop() - (FLOATS - yawn * 0.06) * pack.sizes[i] + Math.sin(time * 1.1 + i) * 0.006,
        dips: 1,
        turn: side * -Math.PI * 0.5 + Math.sin(time * 0.2 + i * 2) * 0.5,
        jaw: yawn * 0.6,
        tilt: yawn * 0.12,
      };
    };
    const spot = [x, riverZ(x) + side * people];
    landScene(
      { spot, out: [0, -side] },
      { ...pack, waits: people - riverHalfWidth(x) + 0.35, edge: people - waterEdge(x) },
      idle,
      scene,
    );
    return;
  }
  const people = peopleAt(attack, x);
  const idle = (i) => {
    const home = {
      x: x + (i - 2) * 0.95,
      z: riverZ(x) + side * (people + pack.waits + (i % 2) * 0.55 + away),
    };
    const walk = stroll(home, 80 + i, time, { reach: [0.42, 0.2], every: 9, walk: 4.5, stride: pack.stride });
    const rests = 1 - walk.moving;
    const looks = side * Math.PI * 0.5; // at the people
    const turned = clamp(walk.resting * 0.8, 0, 1) * (1 - clamp((walk.since - 8.2) * 1.4, 0, 1));
    return {
      ...walk,
      turn: walk.turn + Math.atan2(Math.sin(looks - walk.turn), Math.cos(looks - walk.turn)) * turned,
      neck: -0.25 * rests,
      swish: Math.sin(time * 1.6 + i) * 0.4,
      jaw: Math.max(0, Math.sin(time * 1.3 + i * 1.7)) * 0.3,
    };
  };
  landScene({ spot: [x, riverZ(x) + side * people], out: [0, side] }, pack, idle, scene);
}

// ---- All of them ----

const onRiver = ({ kind }) => kind === "crocodile";
const goesRound = ({ kind }) => kind === "walls" || kind === "mine";
export const whereIs = (attack) => {
  if (attack.kind === "walls") {
    const { corners, x, z } = wayRoundCity(attack.city);
    const reach = (i, middle) => Math.max(...corners.map((corner) => Math.abs(corner[i] - middle)));
    return { x, z, long: reach(0, x) + 0.4, wide: reach(1, z) + 0.4 };
  }
  if (attack.kind === "mine") {
    const [x, z] = WORK_SPOTS[attack.place];
    return { x, z, long: 3.8, wide: 3 };
  }
  const { x, side } = fieldFor(attack.place);
  const far = onRiver(attack) ? riverHalfWidth(x) : attack.kind === "hippo" ? riverHalfWidth(x) + 0.6 : 5;
  return { x, z: riverZ(x) + side * far, long: 2.6, wide: 1.5 };
};
// The animals that the pharaoh taps on, while they are only gathering.
export const gatheringAt = ({ x, z }) =>
  gatherings().find((gathering) => {
    const spot = whereIs(gathering);
    return Math.abs(spot.x - x) < spot.long && Math.abs(spot.z - z) < spot.wide;
  });

// ---- Hunts ----

// Somebody wants to see the hunt that has been paid for. Finishes when it's over.
const watched = new Map();
const LONGEST_HUNT = 90;
export function watchHunt(id) {
  return new Promise((done) => {
    watched.set(id, done);
    setTimeout(() => endHunt(id), LONGEST_HUNT * 1000);
  });
}
function endHunt(id) {
  const done = watched.get(id);
  watched.delete(id);
  done?.();
}
export const whereHunted = (id) => {
  const attack = [...beastsNow(), ...gatherings()].find((one) => one.id === id);
  if (!attack || !goesRound(attack)) {
    return attack && { ...(onRiver(attack) ? whereIs(attack) : whereItHappens(attack)), kind: attack.kind };
  }
  const { spot, out } = caughtAt(attack);
  return { x: spot[0] + out[0] * 0.5, z: spot[1] + out[1] * 0.5, kind: attack.kind };
};

// An attack that was going on fades first, and the hunters find everybody standing there as if nothing had begun.
const STANDING = 7.5; // seconds into a round when everybody has come and nothing has happened yet
function goOnHunting(scene, round, seconds) {
  const now = scene.clock % round;
  if (!scene.since && now >= QUIET && scene.fades > 0) {
    scene.fades = Math.max(0, scene.fades - seconds / 0.8);
    return;
  }
  scene.clock += STANDING - now + (now >= QUIET ? round : 0);
  scene.fades = Math.min(1, scene.fades + seconds / 0.8);
  scene.since += scene.fades === 1 ? seconds : 0;
}

let shown = new Map(); // what is on the map by its id, which goes on for a while after it's over
let game = null;
let before = 0;
export function animateAttacks(time) {
  const seconds = clamp(time - before, 0, 0.5);
  before = time;
  clearBank([]);
  if (state.beasts !== game) {
    shown = new Map();
    game = state.beasts;
  }
  const strikes = beastsNow();
  const wanted = new Map([...gatherings(), ...strikes].map((attack) => [attack.id, attack]));
  for (const [id, attack] of wanted) {
    if (!shown.has(id)) {
      if (attack.hunt?.won && !watched.has(id)) {
        continue; // that was before the game was opened
      }
      shown.set(id, {
        hunted: watched.has(id) ? null : attack.hunt,
        since: 0, // how long the hunt has gone on
        fades: 1,
        clock: attack.alone ? 5 : 0,
        name: `attack${id}.${attack.kind}`,
        walkers: {}, // where each of them is and which way it looks
        first: true,
      });
    }
    shown.get(id).attack = attack;
  }
  for (const [id, scene] of shown) {
    const { attack, name } = scene;
    const long = attack.kind === "crocodile" || attack.kind === "hippo" ? HUNT_ON_WATER : HUNT_ON_LAND;
    const ROUND = onRiver(attack) ? RIVER_ROUND : LAND_ROUND;
    if (attack.hunt && attack.hunt !== scene.hunted && (watched.has(id) || scene.since)) {
      goOnHunting(scene, ROUND, seconds);
      if (scene.since >= long) {
        endHunt(id);
        if (!attack.hunt.won) {
          Object.assign(scene, { hunted: attack.hunt, since: 0 });
          delete scene.walkers.order;
        }
      }
    }
    // After a hunt that was won, nobody has to be there any more.
    const won = !!attack.hunt?.won && scene.since >= long;
    const stays = wanted.has(id) && !won;
    // Whatever has begun goes on to its end, so nobody disappears out of the middle of it.
    const now = scene.clock % ROUND;
    const strikesNow = stays && !!attack.alone && !attack.met && !scene.since;
    scene.clock =
      strikesNow || now >= QUIET
        ? scene.clock + seconds
        : Math.min(scene.clock + seconds, scene.clock - now + QUIET - 0.01);
    const quiet = now < QUIET;
    const here = glide(name, (stays || !quiet) && !scene.first ? 1 : 0, COMES);
    const met = glide(name + "met", attack.met && quiet ? 1 : 0, 0.3);
    if (scene.first) {
      scene.first = false;
      continue;
    }
    if (!here && !stays) {
      shown.delete(id);
      continue;
    }
    if (!goesRound(attack)) {
      const unsafe = onRiver(attack) ? 0 : smooth(here);
      clearBank([{ ...fieldFor(attack.place), long: LONG + 0.3, unsafe }]);
    }
    if (landShows(whereIs(attack).x)) {
      const drawn = {
        now,
        round: Math.floor(scene.clock / ROUND),
        here: smooth(here) * smooth(scene.fades),
        hunt: scene.since ? attack.hunt : null,
        since: scene.since,
        met,
        time,
        number: id,
        walkers: scene.walkers,
      };
      const byTheWater = onRiver(attack) || attack.kind === "hippo";
      if (onRiver(attack) || (byTheWater && drawn.hunt)) {
        // The boats that go past keep away from it, and further still when there are hunters in boats.
        const { x, side } = fieldFor(attack.place);
        const [long, wide, out] = drawn.hunt
          ? [2.6, 0.95, riverHalfWidth(x) - 0.4]
          : [1.3, 0.75, riverHalfWidth(x)];
        passes("attack" + id, x, side * out, long, wide, 0);
      }
      if (onRiver(attack)) {
        const { x, z } = whereIs(attack);
        drawScene({ x, z }, () => riverScene(fieldFor(attack.place), attack.kind, drawn));
      } else if (goesRound(attack)) {
        circle(attack, drawn);
      } else {
        drawScene(whereItHappens(attack), () => field(attack, drawn));
      }
    }
  }
}
