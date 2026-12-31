// The people who live on the land: farmers at their farms and townsfolk in the streets round the cities.
// Only the ones in view are drawn.
import { cityModels, dockHeight } from "../art/city-models.js";
import { grownCities } from "../art/great-city.js";
import { besideCanals } from "../art/canals.js";
import { groundHeight } from "../art/ground.js";
import { farmsLived } from "../art/living-land.js";
import { drawScene, drawSmall, stepSize } from "../art/small-scenes.js";
import { stamp } from "../art/shapes.js";
import { riverZ, WIDER } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, riverHalfWidth, standsOnIsland } from "../map/river-shape.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { toDryLand } from "../map/waters.js";
import { greatFieldAt, workInField } from "./great-fields.js";
import { hatesKing } from "../rules/cities.js";
import { landMemory } from "../rules/land.js";
import { isCircled } from "../rules/animal-attacks.js";
import { state } from "../rules/state.js";
import { reachOfView, view } from "./camera.js";
import { townLook, workerLook } from "./looks.js";
import { PERSON_SIZE } from "./people.js";
import { jobPose, walkPose } from "./poses.js";
import { isSeenAsHeld } from "./raid-clock.js";
import { drawPerson, roomForMore } from "./skeleton.js";
import { isHere, stepsAside } from "./step-aside.js";
import { drawStroke } from "./strokes.js";

const SIZE = PERSON_SIZE * 0.86;
const WORK = [
  ["sit", "grind"],
  ["hoe", "hoe"],
  ["sickle", "sickle"],
];
export const inView = (x) => Math.abs(x - view.x) < reachOfView() + 2;

let lift = 0.03;

export function drawAt(x, z, turn, pose, number, raised = 0, look = workerLook(number), walks = false) {
  stamp.position.set(x, Math.max(groundHeight(x, z) + lift, dockHeight(x, z)) + raised, z);
  stamp.rotation.set(0, turn, 0);
  stamp.scale.setScalar(SIZE * look.size * (0.94 + unevenness(number, 1) * 0.1));
  stamp.updateMatrix();
  isHere(number, x, stamp.position.y, z, turn, number, walks);
  drawPerson(stamp.matrix, pose, look);
}

// Back and forth between two places, and to one side of whoever is in the way.
export function drawWalker(fromX, fromZ, toX, toZ, time, number, load, look) {
  const phase = time * 0.32 + number * 2.3;
  const travelled = (Math.sin(phase) + 1) / 2;
  const forward = Math.cos(phase);
  const length = Math.hypot(toX - fromX, toZ - fromZ);
  const turn = Math.atan2((toX - fromX) * Math.sign(forward), (toZ - fromZ) * Math.sign(forward));
  const pose = walkPose(
    (Math.sign(forward) * travelled * length) / (0.093 * SIZE * stepSize()),
    Math.min(1, Math.abs(forward) * 2.5),
    forward > 0 ? load : undefined,
    time + number,
  );
  const [x, z] = [fromX + (toX - fromX) * travelled, fromZ + (toZ - fromZ) * travelled];
  const aside = stepsAside(number, x, groundHeight(x, z) + lift, z, turn);
  drawAt(x + Math.cos(turn) * aside, z - Math.sin(turn) * aside, turn, pose, number, 0, look, true);
}

const STROLL = 0.45;
const inTheFields = {};

// A farmer whose land is part of a great field, going from plant to plant.
function drawInField(field, job, homeX, homeZ, homeTurn, number, seconds, time) {
  const person = (inTheFields[number] ??= { x: homeX, z: homeZ, walked: 0 });
  const beat = time * 3 + number;
  const found = workInField(field, person, job, beat, homeX, homeZ, seconds);
  const goal = found ? { ...found } : { x: homeX, z: homeZ, turn: homeTurn, job: "watch" };
  goal.x = besideCanals(goal.x, goal.z);
  const far = Math.hypot(goal.x - person.x, goal.z - person.z);
  if (far > 0.04) {
    const step = Math.min(far, seconds * STROLL);
    const turn = Math.atan2(goal.x - person.x, goal.z - person.z);
    person.x += Math.sin(turn) * step;
    person.z += Math.cos(turn) * step;
    person.walked += step;
    drawAt(person.x, person.z, turn, walkPose(person.walked / (0.093 * SIZE), 1, job, beat), number);
  } else {
    drawAt(person.x, person.z, goal.turn, jobPose(goal.job, beat), number);
    drawStroke(goal.job, beat, person.x, groundHeight(person.x, person.z) + lift, person.z, goal.turn, SIZE);
  }
}

// Everybody from the hamlet, with a little room between them.
const TOGETHER = [
  [0, 0],
  [0.42, 0.1],
  [-0.38, 0.22],
];

export function animateFarmers(seconds, time) {
  farmsLived.forEach((farm, index) => {
    if (!roomForMore() || !inView(farm.x)) {
      return;
    }
    const { x, z, side, row } = farm;
    const place = { x, z, side };
    const number = index * 3 + 40;
    lift = row < 0 && !state.season ? 0.13 : 0.03;
    const [first, second] = WORK[state.season];
    if (state.season && row <= 0) {
      // Out in the black land between the house and the river.
      const along = x - 0.4 + unevenness(x, 1) * 0.8;
      const out = riverHalfWidth(along) + 0.9 + unevenness(x, 2) * (fieldEdge(along) - WIDER - 2.3);
      const { x: dryX, z: workZ } = toDryLand({ x: along, z: riverZ(along) + side * out }, 0.5);
      const workX = besideCanals(dryX, workZ, 1); // with room for the others of the hamlet
      const turn = side > 0 ? 2.6 : 0.5;
      const field = greatFieldAt(workX);
      if (field) {
        drawSmall(() => drawInField(field, first, workX, workZ, turn, number, seconds, time));
      } else {
        // Their own strip is reaped by river-fields.js, and they bind the sheaves.
        const job = first === "sickle" ? "mould" : first;
        drawScene(
          { x: workX, z: workZ, side },
          (copy) => {
            const beat = time * 3 + number + copy * 2;
            drawAt(workX, workZ, turn, jobPose(job, beat), number + copy * 700);
            drawStroke(job, beat, workX, groundHeight(workX, workZ) + lift, workZ, turn, SIZE);
          },
          TOGETHER,
        );
      }
      if (farm.size >= 1) {
        const load = state.season === 1 ? "seedBag" : "sheaf";
        drawSmall(() => drawWalker(workX + 0.5, workZ, x + 0.3, z - side * 0.45, time, number + 1, load));
      }
    } else {
      drawScene(
        place,
        (copy) => {
          const own = number + copy * 700;
          drawAt(x - 0.3, z - side * 0.62, 0.4, jobPose(state.season ? first : second, time * 3 + own), own);
          if (farm.size >= 2) {
            drawWalker(x - 0.8, z - side * 0.6, x + 0.9, z - side * 0.66, time, own + 1, "basket");
          }
        },
        TOGETHER,
      );
    }
  });
}

export function animateTownsfolk(time) {
  const { cities } = landMemory();
  lift = 0.03;
  state.cities.forEach((city, index) => {
    if (grownCities[index].goal) {
      return; // city-people.js draws them
    }
    const { x, z } = cityModels[index];
    // The people of a city that hates the pharaoh are drawn by angry-city.js.
    if (
      city.dead ||
      isSeenAsHeld(city) ||
      city.stage === 2 ||
      hatesKing(city) ||
      isCircled(index) ||
      x === undefined ||
      !inView(x)
    ) {
      return;
    }
    // On the west bank the gate opens on the fields, which are under water in the flood, or on a side channel.
    const wet =
      z < riverZ(x) &&
      !standsOnIsland(x, z) &&
      (!state.season || (!city.at && RIVERSIDE_CITIES.includes(index)));
    const doorstep = wet ? 1.62 : 2.6;
    // Nobody walks over the feet of a golden god, or through what the city has put up beside its gate.
    const { works } = cities[index];
    const byTheGate = works?.some((work) => work.list === "statues");
    const roundStatue = (city.statue || byTheGate) && doorstep > 2 ? 0.55 : 0;
    const people = Math.min(14, 3 + Math.floor(cities[index].size / 3));
    for (let i = 0; i < people && roomForMore(); i++) {
      const number = index * 31 + i;
      const load = [undefined, "basket", "breadBasket", undefined, "carriedStone"][number % 5];
      const ahead = Math.min(doorstep, 1.6 + (i % 3) * 0.12) + roundStatue;
      if (i % 3 === 0) {
        // In and out of the gate.
        drawWalker(
          x + (i % 2 ? 0.12 : -0.12),
          z + 0.9,
          x + (i % 2 ? 0.3 : -0.3),
          z + doorstep,
          time,
          number,
          load,
          load === "carriedStone" ? undefined : townLook(number),
        );
      } else {
        // By the water there is no room to go round the statues, so they turn back before them.
        const hemmedIn = byTheGate && !roundStatue;
        const reach =
          (hemmedIn ? 0.6 : 1.4) + unevenness(number, 2) * (hemmedIn ? 0.1 : works?.length ? 0.7 : 2.4);
        // They turn back before the people who pray to the golden god.
        const far = city.statue ? 0.55 : reach * 0.8;
        drawWalker(
          x - reach,
          z + ahead,
          x + far,
          z + ahead + 0.1,
          time * 0.7,
          number,
          load,
          townLook(number),
        );
      }
    }
  });
}
