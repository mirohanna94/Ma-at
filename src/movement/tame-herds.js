// Horses, sheep and pigs on ground of their own beyond the farms, and what they do in each season. The herds stay up here in
// the flood and get fodder; at planting there is grass, and in the harvest there is stubble and there are young.
import { drawScene } from "../art/small-scenes.js";
import { putThing } from "../art/river-life-models.js";
import { TAU } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { HERD_GROUNDS } from "../map/wild-spots.js";
import { grazing, hop, lying, notYet, ownPlace, stand, throughTheYear } from "./herd-steps.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, peopleShow } from "./river-people.js";
import { glide, stroll } from "./wild-steps.js";
import { landIsFree } from "./river-yards.js";

// Cut fodder in a row, while the grass is under water.
function fodder(spot, number, across) {
  const here = glide("fodder" + number, workAt(spot.x).season === 0 ? 1 : 0, 0.4);
  for (let i = 0; here > 0.02 && i < 6; i++) {
    const x = spot.x - 0.75 + i * 0.3;
    const z = spot.z + across + (i % 2) * 0.05;
    putThing("sheaf", x, stand(x, z), z, i * 1.9, here * 0.9);
  }
}
const atFodder = (spot, i, many, across, time, number, size) => ({
  x: spot.x - 0.75 + (1.5 * i) / Math.max(1, many - 1),
  z: spot.z + across + 0.3 * (i % 2 ? 1 : -1),
  turn: (i % 2 ? 1 : -1) * (Math.PI / 2) + Math.sin(i * 5) * 0.2,
  size,
  legs: 0,
  neck: -0.95 - Math.sin(time * 1.3 + i * 2 + number) * 0.25,
  swish: Math.sin(time * 2 + i) * 0.35,
});

// A young one that keeps to its mother's side.
function young(kind, name, spot, mother, number, time, size) {
  const beside = () => {
    const walk = stroll({ x: mother.x + 0.08, z: mother.z + 0.3 }, number, time, {
      reach: 0.16,
      every: 7,
      walk: 2.4,
      stride: 0.12,
    });
    return { ...walk, size, up: hop((time + number) % 6, 4, 0.4) * 0.07 };
  };
  throughTheYear(kind, name, spot.x, [() => notYet(beside()), () => notYet(beside()), beside], 0.12);
}

// Twice round the others in front of a chariot, and then a long rest. `behind` is how far after the horses it comes.
const ROUND_EVERY = 26;
const ROUND = 13;
const WIDE = 1.55;
const DEEP = 1.15;
function onTheTrack(spot, time, behind, aside = 0) {
  const now = (time + spot.chance * 20) % ROUND_EVERY;
  const share = Math.min(1, now / ROUND);
  const angle = (share - Math.sin(share * TAU) / TAU) * TAU * 2 + spot.chance * 6 - behind;
  const fast = Math.sin(share * Math.PI);
  const beat = time * 10 + aside * 9;
  return {
    x: spot.x + Math.cos(angle) * (WIDE + aside),
    z: spot.z + Math.sin(angle) * (DEEP + aside),
    turn: -Math.atan2(Math.cos(angle) * DEEP, -Math.sin(angle) * WIDE),
    size: HORSE,
    legs: Math.sin(beat) * 0.7 * fast,
    lift: Math.cos(beat) * fast,
    tilt: Math.cos(beat) * 0.05 * fast,
    neck: 0.12 - 0.2 * fast,
    tail: 0.6 * fast,
    swish: Math.sin(time * 2) * 0.3,
  };
}
// People drive in the cool of the planting season. Horses pulled chariots, and were hardly ever ridden.
function chariot(spot, number, time) {
  const here = glide("chariot" + number, workAt(spot.x).season === 1 ? 1 : 0, 0.17);
  if (here < 0.02) {
    return;
  }
  const { x, z, turn } = onTheTrack(spot, time, 0.36);
  const top = stand(x, z);
  putThing("chariot", x, top, z, turn, here * 1.35);
  if (here === 1) {
    drawAtWork(x, z, turn + Math.PI / 2, "watch", number + 1, time, { y: top + 0.2 });
  }
}

const HORSE = 1.2;
function horses(spot, number, time) {
  fodder(spot, number, 0);
  chariot(spot, number, time);
  for (let i = 0; i < 5; i++) {
    const home = ownPlace(spot, i, 5, 0.72);
    const graze = () =>
      grazing(home, number + i, time, HORSE, {
        deep: 1.3,
        reach: 0.16,
        every: 17 + i * 2,
        walk: 6,
        stride: 0.24,
      });
    throughTheYear(
      i === 1 ? "greyHorse" : "horse",
      `horse${number}.${i}`,
      spot.x,
      [
        () => atFodder(spot, i, 5, 0, time, number, HORSE),
        () => (i < 3 ? graze() : onTheTrack(spot, time, 0, i === 3 ? -0.1 : 0.1)),
        graze,
      ],
      0.26,
    );
  }
  young("horse", "foal" + number, spot, ownPlace(spot, 0, 5, 0.72), number + 8, time, 0.7);
  drawAtWork(spot.x - 1.45, spot.z + 0.7, 1.4, "watch", number, time * 3);
}

const SHEEP = 1.2;
function sheep(spot, number, time) {
  fodder(spot, number, 0);
  for (let i = 0; i < 9; i++) {
    const home = ownPlace(spot, i, 9, 0.55 + (i % 3) * 0.3);
    throughTheYear(
      "sheep",
      `sheep${number}.${i}`,
      spot.x,
      [
        () =>
          i < 6
            ? atFodder(spot, i, 6, 0, time, number, SHEEP)
            : lying(ownPlace(spot, i, 9, 1.15), i, time, SHEEP),
        () => {
          // Driven up and down over the seed, to tread it into the ground.
          const lane = {
            x: spot.x + ((i % 3) - 1) * 0.42 + unevenness(i, 2) * 0.12,
            z: spot.z + (Math.floor(i / 3) - 1) * 0.32 + (unevenness(2, i) - 0.5) * 0.12,
          };
          const late = time * 0.35 - unevenness(i, 6) * 0.35;
          const way = Math.sin(late);
          const speed = Math.cos(late);
          const beat = time * 8 + i;
          return {
            x: lane.x + way * 0.95,
            z: lane.z,
            turn: Math.PI / 2 - (Math.PI / 2) * Math.max(-1, Math.min(1, speed * 6)),
            size: SHEEP,
            legs: Math.sin(beat) * 0.4 * Math.min(1, Math.abs(speed) * 2),
            lift: Math.cos(beat) * 0.7 * Math.min(1, Math.abs(speed) * 2),
            neck: -0.1,
          };
        },
        () =>
          grazing(home, number + i, time, SHEEP, {
            deep: 1.35,
            reach: 0.14,
            every: 14 + i,
            walk: 4,
            stride: 0.14,
          }),
      ],
      0.16,
    );
  }
  for (let i = 0; i < 3; i++) {
    young("sheep", `lamb${number}.${i}`, spot, ownPlace(spot, i * 3, 9, 0.55), number + 20 + i, time, 0.62);
  }
  drawAtWork(spot.x - 1.5, spot.z + 0.5, 1.4, "watch", number, time * 3);
}

const PIG = 1.1;
function pigs(spot, number, time) {
  const mud = glide("wallow" + number, workAt(spot.x).season === 0 ? 1 : 0, 0.4);
  if (mud > 0.02) {
    putThing("mudPit", spot.x, stand(spot.x, spot.z) - 0.03, spot.z, 0, [mud * 1.7, 0.35, mud * 1.45]);
  }
  for (let i = 0; i < 6; i++) {
    const home = ownPlace(spot, i, 6, 0.55 + (i % 2) * 0.3);
    const root = (reach, every) => {
      const walk = stroll(home, number + i, time, { reach, every, walk: 3, stride: 0.12 });
      return { ...walk, size: PIG, neck: -0.35 - Math.sin(time * 5 + i) * 0.1 * (1 - walk.moving) };
    };
    throughTheYear(
      "pig",
      `pig${number}.${i}`,
      spot.x,
      [
        // Lying in the mud, and rolling a little.
        () => ({ ...lying(home, i, time, PIG), lean: Math.sin(time * 0.8 + i * 2) * 0.12 }),
        () => root(0.3, 4 + i * 0.5),
        () => root(0.18, 11 + i),
      ],
      0.12,
    );
  }
  for (let i = 0; i < 5; i++) {
    const row = () => {
      const lead = ownPlace(spot, 0, 6, 0.55);
      const walk = stroll({ x: lead.x, z: lead.z + 0.32 }, number + 9, time - i * 0.35, {
        reach: 0.24,
        every: 9,
        walk: 4,
        stride: 0.07,
      });
      return { ...walk, z: walk.z + (i % 2) * 0.09, x: walk.x - i * 0.075, size: 0.4 };
    };
    throughTheYear("pig", `piglet${number}.${i}`, spot.x, [() => notYet(row()), () => notYet(row()), row]);
  }
  drawAtWork(spot.x + 1.35, spot.z + 0.45, -1.4, "sit", number, time * 3);
}

const KINDS = { horses, sheep, pigs };

export function animateTameHerds(time, busy, builtNear) {
  HERD_GROUNDS.forEach((spot, index) => {
    if (spot.chance <= busy + 0.1 && peopleShow(spot.x, 3) && !builtNear(spot) && landIsFree(spot, 1, 0.8)) {
      drawScene(spot, () => KINDS[spot.kind](spot, 5000 + index * 30, time + unevenness(index, 8) * 40));
    }
  });
}
