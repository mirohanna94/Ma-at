// The people round one of the pharaoh's buildings while it takes the center of the stage: the masons who lay its last stones,
// with everybody from round about coming to look and to cheer, or those who take one down and carry its stones away.
import { siteSpot } from "../art/spots.js";
import { cityCovers } from "../art/great-city.js";
import { drawSmall } from "../art/small-scenes.js";
import { shownShare } from "../art/site-progress.js";
import { clamp, lerp } from "../lib/maths.js";
import { isDry } from "../map/waters.js";
import { drawDust } from "../movement/city-raid.js";
import { masonsAtWork } from "../movement/jobs/building-site.js";
import { townLook } from "../movement/looks.js";
import { drawAtWork, drawCarrier, drawWalking } from "../movement/river-people.js";

const NUMBERS = 39000;
const COMERS = 22;
const COMES_FROM = 4.6;
const PACE = 0.62;
const GO_HOME = 9; // seconds, after the view has gone somewhere else

let scene = null; // { building, taken, age, left, cheers }

/** `taken` if it's being taken down. */
export function gatherAt(building, taken) {
  scene = { building, taken, age: 0, left: 0, cheers: 0, seen: false };
}
export function letThemGo() {
  if (scene) {
    scene.seen = true;
  }
}
export const cheeredFor = () => scene?.cheers ?? 0;

// Half a ring in front of the building, in two rows.
function standsAt(i, great) {
  const angle = (i / (COMERS - 1) - 0.5) * 2.3 + ((i * 7) % 5) * 0.02;
  const far = (great ? 3.6 : 2.5) + (i % 2) * 0.26 + ((i * 11) % 7) * 0.03;
  return [Math.sin(angle) * far, Math.cos(angle) * far];
}

const onLand = ([x, z]) => isDry(x, z, 0.2) && !cityCovers(x, z);

function drawComers({ building, age, left, cheers }, [x, z], time) {
  for (let i = 0; i < COMERS; i++) {
    const [dx, dz] = standsAt(i, building.great);
    const goal = [x + dx, z + dz];
    const side = dx < 0 ? -1 : 1;
    const sideways = 0.4 + (i % 3) * 0.3;
    // From their own side if there is land, and otherwise from wherever there is.
    const home = [
      [side * COMES_FROM, sideways],
      [-side * COMES_FROM, sideways],
      [side * sideways, COMES_FROM],
    ]
      .map(([alongX, alongZ]) => [goal[0] + alongX, goal[1] + alongZ])
      .find(onLand);
    if (!home || !onLand(goal)) {
      continue;
    }
    const child = i % 6 === 3;
    const look = child ? undefined : townLook(NUMBERS + i);
    const far = Math.hypot(home[0] - goal[0], home[1] - goal[1]);
    const pace = PACE * (child ? 1.35 : 0.85 + ((i * 13) % 5) * 0.08);
    const walked = clamp((age - ((i * 5) % 9) * 0.25) * pace, 0, far) - left * pace;
    if (walked <= 0) {
      continue;
    }
    const share = Math.min(1, walked / far);
    const at = [lerp(home[0], goal[0], share), lerp(home[1], goal[1], share)];
    const size = Math.min(1, walked * 3);
    if (share < 1) {
      const turn = Math.atan2(goal[0] - home[0], goal[1] - home[1]) + (left ? Math.PI : 0);
      drawWalking(...at, turn, left ? far - walked : walked, NUMBERS + i, { child, look, size });
      continue;
    }
    const own = (i * 37) % 10;
    const job =
      cheers > own * 0.1 ? (child ? "waveBoth" : ["waveBoth", "clap", "wave", "adore"][i % 4]) : "watch";
    drawAtWork(...at, Math.atan2(-dx, -dz), job, NUMBERS + i, time * 3 + i, { child, look, still: true });
  }
}

const HEAPS = [
  [2.9, 2.2],
  [-2.9, 2.3],
];
function drawTakers({ building, left }, [x, z], time) {
  const near = building.great ? 1.9 : 1.25;
  if (!left) {
    [-0.8, 0, 0.8].forEach((dx, i) =>
      drawAtWork(x + dx, z + near, Math.PI, "maul", NUMBERS + 60 + i, time * 3 + i * 2, { still: true }),
    );
  }
  HEAPS.forEach(([dx, dz], side) => {
    for (let i = 0; i < 3; i++) {
      const from = [x + Math.sign(dx) * near * 0.8, z + near * 0.7 + i * 0.16];
      drawCarrier(
        from,
        [x + dx + i * 0.2, z + dz + i * 0.14],
        NUMBERS + 70 + side * 5 + i,
        time,
        "carriedStone",
      );
    }
  });
}

export function animateAtABuilding(seconds, time) {
  if (!scene) {
    return;
  }
  scene.age += seconds;
  scene.left += scene.seen ? seconds : 0;
  if (scene.left > GO_HOME) {
    scene = null;
    return;
  }
  const { building, taken } = scene;
  const spot = siteSpot(building.at);
  const [x, z] = spot;
  if (taken) {
    drawSmall(() => drawTakers(scene, spot, time));
    const since = scene.age % 1.4;
    const number = Math.floor(scene.age / 1.4);
    if (!scene.left) {
      drawDust(x + ((number * 7) % 5) * 0.4 - 0.8, z + 0.9, since, 1.1, number);
    }
    return;
  }
  if (shownShare(building) >= 1) {
    scene.cheers += seconds;
  } else if (building.type !== "quay") {
    masonsAtWork(building, x, z, 2, true, time);
  }
  drawSmall(() => drawComers(scene, spot, time));
}
