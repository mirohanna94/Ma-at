// The animals of the desert, and what each does in the flood, at planting and in the harvest. The sources are in
// ideas/wildlife/README.md.
import { drawScene } from "../art/small-scenes.js";
import { putWild } from "../art/wild-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { FOXES, GAZELLES, HARES, HYENAS, IBEXES, JACKALS, LIONS, OSTRICHES } from "../map/wild-spots.js";
import { grazing, hop, lifts, lying, notYet, ownPlace, stand, throughTheYear } from "./herd-steps.js";
import { landShows } from "./river-people.js";
import { glide, stepping, stroll } from "./wild-steps.js";
import { workAt } from "./river-clock.js";

const WILD = 0.6; // a little bigger than people, because nobody stands beside them
const smooth = (share) => share * share * (3 - 2 * share);

// ---- Gazelles ----

// They graze, look up, and all at once they are off over the next dune.
const RUNS_EVERY = 46;
const RUN = 6;
function grazeAndRun(spot, home, number, i, time, size) {
  const clock = time + spot.chance * 50;
  const round = clock % RUNS_EVERY;
  const ahead = Math.floor(clock / RUNS_EVERY) % 2 ? -1 : 1;
  const share = clamp(round / RUN, 0, 1);
  const fast = Math.sin(share * Math.PI);
  const graze = grazing({ x: home.x - spot.x, z: home.z }, number + i, time, size, {
    deep: 1.75,
    reach: 0.26,
    every: 13 + i,
    walk: 4,
  });
  const beat = time * 13 + i * 1.7;
  const calm = 1 - clamp(fast * 4, 0, 1);
  return {
    ...graze,
    x: spot.x + ahead * (smooth(share) - 0.5) * 5 + graze.x,
    turn: lerp(ahead > 0 ? 0 : Math.PI, graze.turn, calm),
    up: Math.max(0, Math.sin(beat)) * 0.17 * fast,
    legs: graze.legs * calm + Math.sin(beat) * 0.85 * (1 - calm),
    lift: graze.lift * calm + Math.cos(beat) * (1 - calm),
    neck: graze.neck * calm - 0.25 * (1 - calm),
    tail: Math.sin(time * 5 + i) * 0.3,
    tilt: Math.cos(beat) * 0.14 * fast,
  };
}

// In the heat of the flood they rest, and the big male goes round his does. At planting there is grass, and the herd is at its
// largest. In the harvest the fawns have come, and lie still while their mothers graze beside them.
export function gazelles(spot, number, time, many = 6) {
  for (let i = 0; i < many; i++) {
    const home = ownPlace(spot, i, many, 0.75 + (i % 2) * 0.45);
    const size = i ? 1 : 1.12;
    throughTheYear("gazelle", `gazelle${number}.${i}`, spot.x, [
      () =>
        i
          ? lying(home, number + i, time, size, 0.1)
          : grazing(spot, number, time, size, { deep: 0.4, reach: [1.7, 1.3], every: 9, walk: 7 }),
      () => grazeAndRun(spot, home, number, i, time, size),
      () => grazing(home, number + i, time, size, { deep: 1.75, reach: 0.2, every: 15 + i, walk: 4 }),
    ]);
  }
  for (let i = 0; i < 2; i++) {
    const mother = ownPlace(spot, i * 2 + 1, many, 1.2);
    const home = { x: mother.x + 0.3, z: mother.z + 0.24 };
    const fawn = () => {
      const up = lifts(time, number + i * 1.7, 17);
      const about = stroll(home, number + 20 + i, time, { reach: 0.1, every: 8, walk: 2, stride: 0.09 });
      return { ...about, size: 0.55, lie: 1 - up, legs: about.legs * up, lift: about.lift * up };
    };
    throughTheYear("gazelle", `fawn${number}.${i}`, spot.x, [
      () => notYet(fawn()),
      () => notYet(fawn()),
      fawn,
    ]);
  }
}

// ---- Ostriches ----

// Eggs in the flood, the dance at planting, and in the harvest a row of chicks behind the pair.
function ostriches(spot, number, time) {
  const nest = ownPlace(spot, 0, 4, 1.4);
  const eggs = glide("eggs" + number, workAt(spot.x).season === 0 ? 1 : 0, 0.4);
  putWild("eggs", nest.x + 0.32, stand(nest.x + 0.32, nest.z), nest.z, 0, eggs * 1.5);
  for (let i = 0; i < 4; i++) {
    const home = ownPlace(spot, i, 4, 1.4);
    const size = i % 2 ? 0.86 : 0.98;
    const peck = (every) => {
      const walk = stroll(home, number + i, time, { reach: 0.5, every, walk: 6, stride: 0.42 });
      const down = (1 - lifts(time, i * 1.3 + number, 7)) * (1 - walk.moving);
      return { ...walk, size, legs: walk.legs * 1.3, neck: -down * 2.35 };
    };
    throughTheYear(
      "ostrich",
      `ostrich${number}.${i}`,
      spot.x,
      [
        () => (i ? peck(14 + i) : { ...lying(home, number, time, size), turn: 2.6, tilt: 0 }),
        () => {
          // Round and round each other, swaying from side to side with their heads low.
          const angle = time * 0.9 + (i % 2) * Math.PI;
          const middle = ownPlace(spot, i < 2 ? 0 : 2, 4, 1.4);
          const beat = time * 7 + i;
          return {
            x: middle.x + Math.cos(angle) * 0.5,
            z: middle.z + Math.sin(angle) * 0.5,
            turn: -angle - Math.PI / 2,
            size,
            legs: Math.sin(beat) * 0.6,
            lift: Math.cos(beat) * 0.8,
            neck: -0.5 + Math.sin(time * 2.2 + i) * 0.35,
            lean: Math.sin(time * 2.2 + i * 2) * 0.16,
          };
        },
        () => peck(16 + i),
      ],
      0.42,
    );
  }
  for (let i = 0; i < 6; i++) {
    const chick = () => {
      const walk = stroll(ownPlace(spot, 1, 4, 1.4), number + 1, time - 0.8 - i * 0.3, {
        reach: 0.5,
        every: 17,
        walk: 6,
        stride: 0.12,
      });
      const aside = (i % 2 ? 0.1 : -0.1) + 0.02 * i;
      return {
        ...walk,
        x: walk.x - 0.2 - i * 0.09,
        z: walk.z + aside,
        size: 0.27,
        neck: walk.moving ? 0 : -(1 - lifts(time, i * 2, 3)) * 2.1,
      };
    };
    throughTheYear("ostrich", `chick${number}.${i}`, spot.x, [
      () => notYet(chick()),
      () => notYet(chick()),
      chick,
    ]);
  }
}

// ---- Ibexes ----

// Two males rise on their back legs, with their front knees folded, and bring their horns together.
const CLASH_EVERY = 6;
const LEANS = 0.75;
// How high it has to come, and how far forward, for its back feet to stay where they are.
const HIPS = [0.11, 0.23];
const upBy = (lean) => HIPS[0] * Math.sin(lean) - HIPS[1] * (1 - Math.cos(lean)) - 0.2 * 0.03 * lean;
const forwardBy = (lean) => HIPS[1] * Math.sin(lean) - HIPS[0] * (1 - Math.cos(lean));
function clash(spot, i, time, size) {
  const now = (time + spot.chance * 9) % CLASH_EVERY;
  const toOther = i ? -1 : 1;
  const away = smooth(clamp((now - 0.8) / 1.6, 0, 1)) - smooth(clamp((now - 3.1) / 0.45, 0, 1));
  const rise = smooth(clamp((now - 2.1) / 0.6, 0, 1)) * (1 - smooth(clamp((now - 3.05) / 0.4, 0, 1)));
  const lean = rise * LEANS;
  const goes =
    Math.sin(clamp((now - 0.8) / 1.6, 0, 1) * Math.PI) + Math.sin(clamp((now - 3.1) / 0.45, 0, 1) * Math.PI);
  const step = stepping(away * 0.3, 0.16, Math.min(1, goes) * (1 - rise));
  return {
    x: spot.x - toOther * (0.36 + away * 0.3 - forwardBy(lean) * size),
    z: spot.z,
    turn: i ? Math.PI : 0,
    size,
    up: upBy(lean) * size,
    rear: rise,
    tilt: lean,
    ...step,
    neck: -0.5 + rise * 0.05,
  };
}

function ibexes(spot, number, time) {
  for (let i = 0; i < 5; i++) {
    const home = ownPlace(spot, i, 5, 1.15);
    const size = [1.08, 1, 0.84, 0.8, 0.82][i];
    const graze = () =>
      grazing(home, number + i, time, size, {
        deep: 1.3,
        reach: 0.3,
        every: 19 + i * 2,
        walk: 6,
        stride: 0.2,
      });
    throughTheYear("ibex", `ibex${number}.${i}`, spot.x, [
      () => lying(home, number + i, time, size),
      () => (i < 2 ? clash(spot, i, time, size) : graze()),
      graze,
    ]);
  }
  for (let i = 0; i < 2; i++) {
    const mother = ownPlace(spot, 2 + i, 5, 1.15);
    const kid = () => {
      const walk = stroll({ x: mother.x + 0.05, z: mother.z + 0.32 }, number + 30 + i, time, {
        reach: 0.22,
        every: 5 + i,
        walk: 2,
        stride: 0.1,
      });
      return { ...walk, size: 0.42, up: hop((time + i * 2) % 5, 3, 0.5) * 0.12 };
    };
    throughTheYear("ibex", `kid${number}.${i}`, spot.x, [() => notYet(kid()), () => notYet(kid()), kid]);
  }
}

// ---- Those that hunt ----

const trotting = (home, number, time, size, reach, every = 12) => {
  const trot = stroll(home, number, time, { reach, every, walk: 7, stride: 0.17 });
  return {
    ...trot,
    size,
    neck: trot.moving ? -0.35 : 0.15 + Math.sin(time * 0.8 + number) * 0.1,
    swish: Math.sin(time * 2 + number) * 0.2,
  };
};
// Young that chase each other round and round, and tumble over.
const playing = (middle, i, time, size, wide = 0.26) => {
  const angle = time * 1.6 + i * 2.3 + Math.sin(time * 0.7) * 0.8;
  const beat = time * 11 + i;
  return {
    x: middle.x + Math.cos(angle) * wide,
    z: middle.z + Math.sin(angle) * wide,
    turn: -angle - Math.PI / 2,
    size,
    legs: Math.sin(beat) * 0.5,
    lift: Math.cos(beat) * 0.8,
    up: hop((time + i * 1.3) % 4, 2, 0.45) * 0.08,
    neck: 0.1,
  };
};
// The young of a pair, which are only there in the harvest.
function harvestYoung(kind, name, x, young) {
  throughTheYear(kind, name, x, [() => notYet(young()), () => notYet(young()), young], 0.1);
}

// They look for what the flood leaves behind, howl in pairs at planting, and have pups at the den in the harvest.
function jackals(spot, number, time) {
  for (let i = 0; i < 2; i++) {
    const home = ownPlace(spot, i, 2, 1.1);
    throughTheYear(
      "jackal",
      `jackal${number}.${i}`,
      spot.x,
      [
        () => trotting(home, number + i * 3, time, 1.05, 0.8, 11 + i * 4),
        () => {
          const howl = lifts(time - i * 0.6, number, 12);
          const near = { x: spot.x + (i - 0.5) * 0.7, z: spot.z + i * 0.2 };
          const walk = stroll(near, number + i, time, { reach: 0.12, every: 24, walk: 3, stride: 0.17 });
          return { ...walk, size: 1.05, neck: howl * 0.95 * (1 - walk.moving), tilt: howl * 0.14 };
        },
        () => (i ? lying(home, number, time, 1.05, 0.1) : trotting(home, number + 3, time, 1.05, 0.7, 16)),
      ],
      0.17,
    );
  }
  const den = ownPlace(spot, 1, 2, 1.1);
  for (let i = 0; i < 3; i++) {
    const middle = { x: den.x + 0.55, z: den.z + 0.4 };
    harvestYoung("jackal", `pup${number}.${i}`, spot.x, () => playing(middle, i, time, 0.5));
  }
}

// In the heat they sleep. At planting the lionesses creep forward in a line, and in the harvest there are cubs.
function lions(spot, number, time) {
  ["lion", "lioness", "lioness"].forEach((kind, i) => {
    const home = ownPlace(spot, i, 3, 0.85);
    const size = i ? 1.02 : 1.15;
    const resting = () => lying(home, number + i, time, size);
    throughTheYear(
      kind,
      `lion${number}.${i}`,
      spot.x,
      [
        resting,
        () => {
          const line = { x: spot.x + (i - 1) * 0.25, z: spot.z + (i - 1) * 0.85 };
          const creep = stroll(line, number, time, { reach: [1.3, 0], every: 18, walk: 13, stride: 0.26 });
          return {
            ...creep,
            size,
            up: -0.02 * creep.moving,
            legs: creep.legs * 0.8,
            neck: -0.3 * creep.moving + 0.05,
            swish: Math.sin(time * 1.6 + i * 2) * 0.5,
          };
        },
        () =>
          i === 2
            ? { ...grazing(home, number, time, size, { deep: 0.1, reach: 0.3, every: 30, walk: 8 }) }
            : resting(),
      ],
      0.26,
    );
  });
  const mother = ownPlace(spot, 1, 3, 0.85);
  const outward = { x: mother.x + (mother.x - spot.x) * 0.7, z: mother.z + (mother.z - spot.z) * 0.7 };
  for (let i = 0; i < 3; i++) {
    harvestYoung("lioness", `cub${number}.${i}`, spot.x, () => playing(outward, i, time, 0.42));
  }
}

// A striped hyena goes alone, far out. It sleeps through the hot season.
function hyenas(spot, number, time) {
  throughTheYear(
    "hyena",
    "hyena" + number,
    spot.x,
    [
      () => lying(spot, number, time, 1.05, -0.2),
      () => trotting(spot, number, time, 1.05, [2.2, 1.2], 13),
      () => trotting(spot, number, time, 1.05, 0.7, 19),
    ],
    0.2,
  );
  for (let i = 0; i < 2; i++) {
    const den = { x: spot.x + 1.4, z: spot.z + 0.5 };
    harvestYoung("hyena", `hyenaCub${number}.${i}`, spot.x, () => playing(den, i, time, 0.45));
  }
}

// Asleep in the flood; at planting it listens for a mouse and jumps on it; and in the harvest it has kits.
function foxes(spot, number, time) {
  throughTheYear(
    "fox",
    "fox" + number,
    spot.x,
    [
      () => lying(spot, number, time, 1, -0.5),
      () => {
        const every = 10;
        const now = (time + number) % every;
        const walk = stroll(spot, number, time, { reach: 1, every, walk: 5, stride: 0.12 });
        const jump = hop(now, 7, 0.6);
        return { ...walk, size: 1, up: jump * 0.2, tilt: Math.cos(((now - 7) / 0.6) * Math.PI) * 0.6 * jump };
      },
      () => trotting(spot, number, time, 1, 0.7, 15),
    ],
    0.12,
  );
  for (let i = 0; i < 3; i++) {
    const den = { x: spot.x - 1.2, z: spot.z + 0.4 };
    harvestYoung("fox", `kit${number}.${i}`, spot.x, () => playing(den, i, time, 0.55, 0.17));
  }
}

// Flat in the shade in the flood, boxing at planting, and with leverets in the harvest.
function hares(spot, number, time) {
  for (let i = 0; i < 3; i++) {
    const home = ownPlace(spot, i, 3, 0.55);
    const nibble = (every) => {
      const run = stroll(home, number + i, time, { reach: 0.5, every, walk: 1.4, stride: 0.3 });
      const leap = Math.abs(Math.sin(run.since * 9)) * run.moving;
      return { ...run, size: 1, up: leap * 0.07, tilt: Math.cos(run.since * 9) * 0.2 * run.moving };
    };
    throughTheYear("hare", `hare${number}.${i}`, spot.x, [
      () => lying(home, number + i, time, 1),
      () => {
        if (i === 2) {
          return nibble(7);
        }
        const boxing = lifts(time, number, 8);
        return {
          x: spot.x + (i ? 0.1 : -0.1),
          z: spot.z,
          turn: i ? Math.PI : 0,
          size: 1,
          up: boxing * 0.03,
          tilt: boxing * 0.95,
          rear: boxing * (0.7 + Math.sin(time * 17 + i * 2) * 0.3),
        };
      },
      () => nibble(8 + i),
    ]);
    harvestYoung("hare", `leveret${number}.${i}`, spot.x, () => ({
      ...lying({ x: home.x + 0.12, z: home.z + 0.14 }, number + i, time, 0.5),
      lie: 0.6,
    }));
  }
}

const HERDS = [
  [GAZELLES, gazelles],
  [OSTRICHES, ostriches],
  [IBEXES, ibexes],
  [JACKALS, jackals],
  [LIONS, lions],
  [HYENAS, hyenas],
  [FOXES, foxes],
  [HARES, hares],
];

export function animateHerds(time) {
  HERDS.forEach(([spots, draw], kind) =>
    spots.forEach((spot, index) => {
      if (landShows(spot.x)) {
        drawScene(spot, () => draw(spot, 300 + kind * 100 + index * 9, time), undefined, WILD);
      }
    }),
  );
}
