// A city that can't stand the pharaoh stops working for him, and says so in front of its gate:
// people sit down in the road behind a heap of tools, somebody speaks to them, others throw mud at the pharaoh's
// statue or at the poles they've pulled down from the gate, and a family leaves with everything it owns.
import { cityModels } from "../art/city-models.js";
import { putThing, putWalking } from "../art/river-life-models.js";
import { stamp } from "../art/shapes.js";
import { NEW_WALL_Z } from "../map/city-lots.js";
import { lotsOf } from "../map/growing-cities.js";
import { keepsOff, spotOfWork } from "../map/statue-ground.js";
import { riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { fieldEdge, outOnRiver, standsOnIsland } from "../map/river-shape.js";
import { RIVERSIDE_CITIES } from "../map/sites.js";
import { refusesToWork } from "../rules/cities.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";
import { facingBarge, watchAmount } from "./barge-watchers.js";
import { measured, onPath } from "./caravans.js";
import { drawAt, inView } from "./land-people.js";
import { turnBetween } from "./noticing.js";
import { jobPose } from "./poses.js";
import { drawWalking, landShows, peopleShow, standingHeight, waterTop } from "./river-people.js";
import { drawThing, roomForMore } from "./skeleton.js";

const ACROSS = [-0.19, 0.2, -0.6, 0.61];
const FIRST_ROW = 2.02;
const ROW = 0.44;
const LAST_ROW = FIRST_ROW + ROW * 2;
const LONGEST_LINE = FIRST_ROW + ROW * 5;
const THROW_TIME = 4.2;
const LET_GO = 0.45;
const FLIGHT = 0.6;
const LEAVING_PACE = 0.55;
const FAR_AWAY = 17;

const watchers = {};
const ways = {};

export const isDry = (x, z) => outOnRiver(x, z) < 0.05 && standingHeight(x, z) > waterTop() + 0.05;

// Some cities have fields, or a side channel, right up to the gate. There only the paved way to the water is left.
const onlyThePavedWay = (index) => {
  const { x, z } = cityModels[index];
  return (
    z < riverZ(x) &&
    !standsOnIsland(x, z) &&
    (!state.season || (!state.cities[index].at && RIVERSIDE_CITIES.includes(index)))
  );
};

// Nobody sits or stands in a statue, or in the new wall.
export function roomAt(index, x, z) {
  const { works = [], wall = 0 } = landMemory().cities[index];
  const lots = lotsOf(index, state.cities[index].at);
  const middle = cityModels[index];
  const clear = (spot, apart) => !spot || Math.hypot(spot.x - x, spot.z - z) > apart;
  return (
    isDry(x, z) &&
    (!onlyThePavedWay(index) || Math.abs(x - middle.x) < 0.3 || riverZ(x) - z > fieldEdge(x) + 0.08) &&
    works.every(({ list, place, fallen, spot, much }) =>
      spot
        ? Math.hypot(spot[0] - x, spot[1] - z) > (fallen ? 0.8 * much : keepsOff(much))
        : clear(lots[list][place], list === "statues" && !fallen ? 0.5 : 0.62),
    ) &&
    lots.wall.slice(0, wall).every((piece) => clear(piece, 0.42)) &&
    (!state.cities[index].statue || Math.abs(x - middle.x - 1.25) > 0.5 || z > middle.z + 2.7)
  );
}

// In front of the people who sit in the road, or outside the gate of the new wall, if there is one. Never in the river.
function heapAway(index) {
  const { x, z } = cityModels[index];
  const narrow = onlyThePavedWay(index);
  let away = narrow ? LONGEST_LINE : landMemory().cities[index].wall ? NEW_WALL_Z + 0.65 : LAST_ROW + 0.5;
  while (away > FIRST_ROW && !isDry(x, z + away + 0.3)) {
    away -= 0.15;
  }
  return away;
}

function lying(name, x, z, turn = 0, size = 1) {
  if (isDry(x, z)) {
    putThing(name, x, standingHeight(x, z) - 0.02, z, turn, size);
  }
}

const HEAP_OF_TOOLS = ["hoe", "maul", "hoe", "sickle", "mallet", "hoe", "maul", "sickle", "hoe", "mallet"];
const tool = { name: "", at: stamp.position.clone(), direction: stamp.position.clone() };

// Tools dropped across one another in the road, with the baskets that nobody fills.
function heapOfTools(x, z, number) {
  if (!isDry(x, z)) {
    return;
  }
  stamp.position.set(x, standingHeight(x, z), z);
  stamp.rotation.set(0, 0, 0);
  stamp.scale.setScalar(1.25);
  stamp.updateMatrix();
  HEAP_OF_TOOLS.forEach((name, i) => {
    const angle = unevenness(i, number + 0.3) * 6.3;
    const out = 0.05 + unevenness(i, number + 0.7) * 0.2;
    tool.name = name;
    tool.at.set(Math.cos(angle * 2) * out, 0.01 + i * 0.011, Math.sin(angle * 2) * out * 0.7);
    tool.direction.set(Math.cos(angle), 0.06 + unevenness(i, 5) * 0.12, Math.sin(angle));
    drawThing(stamp.matrix, tool);
  });
  lying("emptyBasket", x - 0.42, z + 0.08, 0.5, 1.2);
  lying("emptyBasket", x + 0.4, z + 0.16, -0.9, 1.1);
}

// They look out over the road with folded arms, and turn their backs on the royal barge.
function sitInTheRoad(index, x, z, people, number, seconds, time) {
  // Where only the paved way is dry, they sit in a long line down to the water.
  const last = onlyThePavedWay(index) ? heapAway(index) - 0.35 : LAST_ROW;
  let seated = 0;
  for (let row = 0; FIRST_ROW + row * ROW <= last + 0.05; row++) {
    for (const [column, across] of ACROSS.entries()) {
      const i = row * ACROSS.length + column;
      const px = x + across + (unevenness(i, number) - 0.5) * 0.12;
      const pz = z + FIRST_ROW + row * ROW + (unevenness(i, number + 1) - 0.5) * 0.1;
      if (seated >= people || !roomForMore() || !roomAt(index, px, pz)) {
        continue;
      }
      seated++;
      const watcher = (watchers[number + i] ??= { x: px, z: pz });
      const away = watchAmount(watcher, seconds, number + i);
      const turn = (unevenness(i, number + 2) - 0.5) * 0.7;
      const job = i % 4 === 1 ? "refuse" : "sitFolded";
      drawAt(
        px,
        pz,
        turnBetween(turn, facingBarge(px, pz) + Math.PI, away),
        jobPose(job, time * 2 + i * 1.9),
        number + i,
      );
    }
  }
}

function speaker(x, z, number, time) {
  const at = [x + 0.02, z + FIRST_ROW - 0.47];
  putThing("brickStack", at[0], standingHeight(...at) - 0.02, at[1], 0.05, [1.1, 0.8, 1.1]);
  drawAt(...at, Math.sin(time * 0.25) * 0.5, jobPose("speak", time * 2), number, 0.2);
}

// Where the poles can lie, seen from the middle of the city.
const POLE_PLACES = [
  [-1.4, 1.7],
  [-1.5, 2.45],
  [1.4, 1.7],
  [1.9, 2.6],
];

// The nearest thing with the pharaoh's mark on it: his fallen statue, or the poles from the gate.
function whatTheyPelt(index, x, z) {
  const fallen = landMemory().cities[index].works?.find((work) => work.kind === "pharaoh" && work.fallen);
  const lot = fallen && spotOfWork(index, state.cities[index].at, fallen);
  if (lot) {
    return { x: lot.x - 0.05, z: lot.z, height: 0.33 };
  }
  const place = POLE_PLACES.find(([across, away]) =>
    [-0.6, 0, 0.6].every((along) => roomAt(index, x + across + along, z + away)),
  );
  return place && { x: x + place[0], z: z + place[1] };
}

function throwMud(index, x, z, number, time) {
  const target = whatTheyPelt(index, x, z);
  if (!target) {
    return;
  }
  if (!target.height) {
    lying("fallenPole", target.x, target.z, 0.06);
  }
  const away = target.x < x ? -1 : 1;
  let people = 0;
  for (let i = 0; i < 16 && people < 4 && roomForMore(); i++) {
    const angle = (i % 2 ? -1 : 1) * Math.ceil((i % 8) / 2) * 0.42 + 0.3;
    const reach = i < 8 ? 1 : 1.45;
    const px = target.x + Math.sin(angle) * reach * away;
    const pz = target.z + Math.cos(angle) * reach;
    if (!roomAt(index, px, pz) || Math.abs(px - x) < 0.85) {
      continue;
    }
    people++;
    const turn = Math.atan2(target.x - px, target.z - pz);
    const now = time + i * 1.37 + number;
    const share = (now / THROW_TIME) % 1;
    drawAt(px, pz, turn, jobPose("throwMud", share * Math.PI * 2), number + i);
    const flown = (share - LET_GO) / (FLIGHT / THROW_TIME);
    // Each throw lands somewhere else.
    const round = Math.floor(now / THROW_TIME);
    const landing = (which) => [
      target.x + (unevenness(i, which + 0.1) - 0.5) * 0.75,
      target.z + (unevenness(i, which + 0.6) - 0.5) * 0.24,
    ];
    const ground = standingHeight(target.x, target.z) + (target.height ?? 0.02);
    if (flown > 0 && flown < 1) {
      const [toX, toZ] = landing(round);
      putThing(
        "clod",
        px + (toX - px) * flown,
        standingHeight(px, pz) +
          0.8 +
          (ground - standingHeight(px, pz) - 0.8) * flown +
          flown * (1 - flown) * 0.9,
        pz + (toZ - pz) * flown,
        time * 6,
      );
    }
    for (let old = flown >= 1 ? 0 : 1; old < 4; old++) {
      const [splashX, splashZ] = landing(round - old);
      putThing("mudSplash", splashX, ground, splashZ, old + i * 2, 0.75);
    }
  }
}

// Past the corner of the walls, and then along the edge of the fields, where nothing is built.
function wayOut(index, x, z, side) {
  const heading = index % 2 ? 1 : -1;
  const beside = state.season && !RIVERSIDE_CITIES.includes(index) ? -0.12 : 0.16;
  const points = [[x + heading * 2.3, z - side * 0.4]];
  for (let gone = 2.6; gone < FAR_AWAY; gone += 0.8) {
    const at = x + heading * gone;
    points.push([at, riverZ(at) + side * (fieldEdge(at) + beside)]);
  }
  return points;
}

// One family at a time, along the river and out of sight. After a while another one goes.
function leaveTown(index, x, z, number, time) {
  const side = z > riverZ(x) ? 1 : -1;
  const key = [index, state.cities[index].at, side, !state.season].join();
  const way = (ways[key] ??= measured(wayOut(index, x, z, side)));
  const gone = ((time + number * 7) * LEAVING_PACE) % (way.length + 6);
  const walk = (behind, draw) => {
    const walked = gone - behind;
    if (walked > 0 && walked < way.length) {
      const at = onPath(way, walked);
      draw(at, Math.atan2(at.dx, at.dz), walked);
    }
  };
  walk(0, (at, turn, walked) => drawWalking(at.x, at.z, turn, walked, number, { load: "stick" }));
  walk(0.6, (at, turn, walked) => {
    const y = standingHeight(at.x, at.z) + Math.abs(Math.sin(walked * 9)) * 0.014;
    putWalking("donkey", at.x, y, at.z, turn - Math.PI / 2, walked);
    putThing("householdLoad", at.x, y + 0.2, at.z, turn - Math.PI / 2, 1);
  });
  walk(1.2, (at, turn, walked) => drawWalking(at.x, at.z, turn, walked, number + 1, { load: "basket" }));
  walk(1.45, (at, turn, walked) =>
    drawWalking(at.x + 0.2, at.z + 0.12, turn, walked, number + 2, { child: true }),
  );
  walk(1.75, (at, turn, walked) => drawWalking(at.x, at.z, turn, walked, number + 3, { child: true }));
}

export function animateAngryCities(seconds, time) {
  const { cities } = landMemory();
  state.cities.forEach((city, index) => {
    const { x, z } = cityModels[index];
    if (x === undefined || !refusesToWork(city)) {
      return;
    }
    const number = 6000 + index * 40;
    if (peopleShow(x, FAR_AWAY) && !standsOnIsland(x, z)) {
      leaveTown(index, x, z, number + 30, time);
    }
    if (landShows(x)) {
      heapOfTools(x, z + heapAway(index), number);
    }
    if (inView(x)) {
      sitInTheRoad(index, x, z, Math.min(14, 6 + Math.floor(cities[index].size / 3)), number, seconds, time);
      speaker(x, z, number + 20, time);
      throwMud(index, x, z, number + 24, time);
    }
  });
}
