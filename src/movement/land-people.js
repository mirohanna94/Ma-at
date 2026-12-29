// The people who live on the land: farmers at their farms and townsfolk in the streets round the cities.
// Only the ones in view are drawn.
import { cityModels, dockHeight } from "../art/city-models.js";
import { groundHeight } from "../art/ground.js";
import { farmsLived } from "../art/living-land.js";
import { stamp } from "../art/shapes.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { roundRubble } from "../map/rubble.js";
import { fieldEdge, riverHalfWidth } from "../map/river-shape.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { hatesKing } from "../rules/cities.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { reachOfView, view } from "./camera.js";
import { hairOf, PERSON_SIZE } from "./people.js";
import { jobPose, walkPose } from "./poses.js";
import { isSeenAsHeld } from "./raid-clock.js";
import { drawPerson, roomForMore } from "./skeleton.js";

const SIZE = PERSON_SIZE * 0.86;
const WORK = [
  ["sit", "grind"],
  ["hoe", "hoe"],
  ["sickle", "sickle"],
];
export const inView = (x) => Math.abs(x - view.x) < reachOfView() + 2;

let lift = 0.03;

// `goesRound` is false for those who have business with the heap itself.
export function drawAt(placeX, placeZ, turn, pose, number, raised = 0, goesRound = true) {
  const [x, z] = goesRound ? roundRubble(placeX, placeZ, turn) : [placeX, placeZ];
  stamp.position.set(x, Math.max(groundHeight(x, z) + lift, dockHeight(x, z)) + raised, z);
  stamp.rotation.set(0, turn, 0);
  stamp.scale.setScalar(SIZE * (0.94 + unevenness(number, 1) * 0.1));
  stamp.updateMatrix();
  drawPerson(stamp.matrix, pose, hairOf(number));
}

export function drawWalker(fromX, fromZ, toX, toZ, time, number, load) {
  const phase = time * 0.32 + number * 2.3;
  const travelled = (Math.sin(phase) + 1) / 2;
  const forward = Math.cos(phase);
  const length = Math.hypot(toX - fromX, toZ - fromZ);
  const turn = Math.atan2((toX - fromX) * Math.sign(forward), (toZ - fromZ) * Math.sign(forward));
  const pose = walkPose(
    (Math.sign(forward) * travelled * length) / (0.093 * SIZE),
    Math.min(1, Math.abs(forward) * 2.5),
    forward > 0 ? load : undefined,
    time + number,
  );
  drawAt(fromX + (toX - fromX) * travelled, fromZ + (toZ - fromZ) * travelled, turn, pose, number);
}

export function animateFarmers(time) {
  farmsLived.forEach((farm, index) => {
    if (!roomForMore() || !inView(farm.x)) {
      return;
    }
    const { x, z, side, row } = farm;
    const number = index * 3 + 40;
    lift = row < 0 && !state.season ? 0.13 : 0.03;
    const [first, second] = WORK[state.season];
    if (state.season && row <= 0) {
      // Out in the black land between the house and the river.
      const workX = x - 0.4 + unevenness(x, 1) * 0.8;
      const workZ =
        riverZ(workX) + side * (riverHalfWidth(workX) + 0.9 + unevenness(x, 2) * (fieldEdge(workX) - 2.3));
      drawAt(workX, workZ, side > 0 ? 2.6 : 0.5, jobPose(first, time * 3 + number), number);
      if (farm.size >= 1) {
        const load = state.season === 1 ? "seedBag" : "sheaf";
        drawWalker(workX + 0.5, workZ, x + 0.3, z - side * 0.55, time, number + 1, load);
      }
    } else {
      drawAt(
        x - 0.3,
        z - side * 0.62,
        0.4,
        jobPose(state.season ? first : second, time * 3 + number),
        number,
      );
      if (farm.size >= 2) {
        drawWalker(x - 0.8, z - side * 0.6, x + 0.9, z - side * 0.66, time, number + 1, "basket");
      }
    }
  });
}

export function animateTownsfolk(time) {
  const { cities } = landMemory();
  lift = 0.03;
  state.cities.forEach((city, index) => {
    const { x, z } = cityModels[index];
    // The people of a city that hates the pharaoh are drawn by angry-city.js.
    if (
      city.dead ||
      isSeenAsHeld(city) ||
      city.stage === 2 ||
      hatesKing(city) ||
      x === undefined ||
      !inView(x)
    ) {
      return;
    }
    // On the west bank the gate opens on the fields, which are under water in the flood, or on a side channel.
    const wet = z < riverZ(x) && (!state.season || (!city.at && RIVERSIDE_CITIES.includes(index)));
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
        );
      } else {
        // By the water there is no room to go round the statues, so they turn back before them.
        const hemmedIn = byTheGate && !roundStatue;
        const reach =
          (hemmedIn ? 0.6 : 1.4) + unevenness(number, 2) * (hemmedIn ? 0.1 : works?.length ? 0.7 : 2.4);
        const far = city.statue && !roundStatue ? 0.7 : reach * 0.8;
        drawWalker(x - reach, z + ahead, x + far, z + ahead + 0.1, time * 0.7, number, load);
      }
    }
  });
}
