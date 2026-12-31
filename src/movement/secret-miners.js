// The people who dig in a mine that is supposed to be finished (src/mines/shut-mines.js). Nobody points at them: there's thin smoke
// where there shouldn't be any, and fresh tracks. Each month they've come a little further. At first there is only an old fire, then
// they dig while a boy keeps watch, then they load the donkeys, and in the last month those go out by the back of the hills.
import { putThing, putWalking } from "../art/river-life-models.js";
import { drawSmall } from "../art/small-scenes.js";
import { secretWay } from "../map/secret-way.js";
import { signsOnTheMap } from "../mines/shut-mines.js";
import { put } from "./jobs/job-tools.js";
import { workAt } from "./river-clock.js";
import {
  drawAtWork,
  drawCarrier,
  drawWalking,
  landShows,
  peopleShow,
  standingHeight,
} from "./river-people.js";

const NUMBERS = 5700; // the first of the numbers that tell these people apart
const PACE = 0.34;
const APART = 0.62; // between one and the next on the way out
const TRAIN = ["stick", "donkey", "donkey", "basket"];
const SMOKE = [0, 0.32, 0.5, 0.5, 0]; // by month, next to a burning house

function donkey(x, z, turn, walked, sacks) {
  const y = standingHeight(x, z);
  if (walked === null) {
    putThing("donkey", x, y, z, turn - Math.PI / 2);
  } else {
    putWalking("donkey", x, y, z, turn - Math.PI / 2, walked);
  }
  if (sacks) {
    putThing("sack", x, y + 0.235, z, turn, 0.8);
  }
}

// One after the other to a hollow behind the hill, and there they wait for the dark.
function theyLeave(seam, age) {
  const way = secretWay(seam);
  const step = Math.hypot(way[1].x - way[0].x, way[1].z - way[0].z);
  const length = (way.length - 1) * step;
  TRAIN.forEach((what, i) => {
    const goal = length - (TRAIN.length - 1 - i) * 0.05 - i * APART;
    const walked = Math.min(goal, Math.max(0, 2 + age * PACE - i * APART));
    const spot = way[Math.min(way.length - 1, Math.floor(walked / step))];
    const rest = walked - Math.floor(walked / step) * step;
    const turn = Math.atan2(spot.dx, spot.dz);
    const [x, z] = [spot.x + Math.sin(turn) * rest, spot.z + Math.cos(turn) * rest];
    const there = walked >= goal;
    if (what === "donkey") {
      donkey(x, z, turn, there ? null : walked, true);
    } else if (there) {
      drawAtWork(x, z, turn + (i ? Math.PI : 0), i ? "sit" : "peer", NUMBERS + i, age + i);
    } else {
      drawWalking(x, z, turn, walked, NUMBERS + i, { load: what });
    }
  });
}

function theyAreThere(seam, { month, age }, time) {
  const { x, z } = seam.mouth;
  const [first] = secretWay(seam);
  if (month === 4) {
    theyLeave(seam, age);
    return;
  }
  // The boy looks one way and then the other. Whoever digs stays by the rock.
  const looks = Math.sin(time * 0.23) > 0 ? 0.7 : 2.6;
  drawAtWork(x + 2.5, z + 0.5, looks, "peer", NUMBERS + 5, time, { child: true });
  drawAtWork(x - 0.2, z + 1.3, Math.PI, "pick", NUMBERS + 6, time * 2.6);
  drawAtWork(x + 0.2, z + 1.42, Math.PI - 0.5, "maul", NUMBERS + 7, time * 2.4 + 2);
  donkey(first.x, first.z + 0.1, 0.9, null, month === 3);
  donkey(first.x + 0.42, first.z + 0.35, 1.3, null, month === 3 && age > 20);
  if (month === 3) {
    drawCarrier([x + 0.1, z + 1.6], [first.x - 0.25, first.z + 0.2], NUMBERS, time, "basket", {
      speed: 0.42,
    });
    drawAtWork(first.x + 0.15, first.z + 0.5, Math.PI, "talk", NUMBERS + 3, time * 2);
  }
}

const fireOf = ({ mouth }) => [mouth.x + 0.9, mouth.z + 1.9];

// Dark enough to see on the sand from high up, and thin enough to miss. Drawn with the smoke of burning cities.
export const secretSmokes = () =>
  signsOnTheMap()
    .filter(({ x }) => landShows(x))
    .map((seam) => {
      const [x, z] = fireOf(seam);
      return { x, z, strong: SMOKE[workAt(seam.x).month] ?? 0 };
    });

export function animateSecretMiners(time) {
  for (const seam of signsOnTheMap()) {
    if (!landShows(seam.x)) {
      continue;
    }
    const now = workAt(seam.x);
    const [fireX, fireZ] = fireOf(seam);
    if (now.month === 2 || now.month === 3) {
      drawSmall(() => put("campFire", fireX, fireZ, { size: [1, 0.9 + Math.sin(time * 9) * 0.15, 1] }));
    }
    if (now.month > 1 && peopleShow(seam.x, 8)) {
      drawSmall(() => theyAreThere(seam, now, time));
    }
  }
}
