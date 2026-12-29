// The high wall that the builders' guild puts round a city that grows. It follows the edge of the city as it was when they began,
// open towards the river and wherever a road goes through. It's built one length after the other, each of them brick by brick,
// and the people who do that are in src/movement/wall-builders.js. The wall of a small city is in high-wall.js.
import { Group } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildInRows } from "./being-built.js";
import { LIMEWASH, sloping } from "./city-parts.js";
import { groundHeight } from "./ground.js";
import { addMesh, box, builtMaterial } from "./shapes.js";
import { world } from "./stage.js";
import { wallSoFar } from "./wall-rows.js";
import { aged } from "./worn.js";
import { buildersFree, cityWork, highWall, WALL_A_SEASON } from "../guilds/city-walls.js";
import { clamp } from "../lib/maths.js";
import { CITIZEN_SIZE } from "../map/city-plan.js";
import { cityPlans } from "../map/growing-cities.js";
import { riverZ, workSpot } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { roadMayPass } from "../map/road-lines.js";
import { isDry } from "../map/waters.js";
import { workAt, workDone } from "../movement/river-clock.js";
import { landHasTurned } from "../movement/season-turn.js";
import { greatCityGoal } from "../rules/great-cities.js";
import { state } from "../rules/state.js";

const TALL = 0.62;
const THICK = 0.17;
const LEAN = 0.02;
const BRICK = "#c69a66";
const POINTS = 30;
const OUTSIDE = 0.42; // from the last houses to the wall
const FARTHEST = 9;
const MONTH = 40; // seconds that a month's work takes while you watch
const CATCHES_UP = 0.02; // of the wall, in a second
const LEFT_BROKEN = 0.3; // of a length that the enemy came through

const walls = new Map(); // by city

// The corners of the wall, or null where there can't be any.
function outline(plan, size) {
  const inside = plan.plots.filter(({ from }) => from < size);
  const x = inside.reduce((sum, plot) => sum + plot.x, 0) / inside.length;
  const z = inside.reduce((sum, plot) => sum + plot.z, 0) / inside.length;
  const reach = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2;
    let far = 0.6;
    for (let out = 0.6; out < FARTHEST; out += 0.12) {
      const [atX, atZ] = [x + Math.sin(angle) * out, z + Math.cos(angle) * out];
      if (plan.coveredFrom(atX, atZ) < size || plan.templeStandsOn(atX, atZ, size)) {
        far = out;
      }
    }
    return far;
  });
  return reach.map((far, i) => {
    const [before, after] = [reach[(i + POINTS - 1) % POINTS], reach[(i + 1) % POINTS]];
    const out = Math.max(far, (before + after) / 2) + OUTSIDE;
    const angle = (i / POINTS) * Math.PI * 2;
    return { x: x + Math.sin(angle) * out, z: z + Math.cos(angle) * out };
  });
}

// The great old temple beside Memphis has walls of its own, so the city's wall stops there and goes on behind it.
const OLD_TEMPLE = [2.3, 1.7];
const isOldTemple = (x, z) => {
  const old = workSpot("old");
  return Math.abs(x - old.x) < OLD_TEMPLE[0] && Math.abs(z - old.z) < OLD_TEMPLE[1];
};

const canStand = (x, z) =>
  !isOldTemple(x, z) &&
  isDry(x, z, 0.2) &&
  Math.abs(z - riverZ(x)) > riverHalfWidth(x) + 0.5 &&
  !roadMayPass(x, z, 0.3);

/** Every length of the wall: { x, z, turn, long }, with its outer side along +z when `turn` is 0. */
function lengthsOf(plan, size) {
  const corners = outline(plan, size);
  return corners.flatMap((one, i) => {
    const other = corners[(i + 1) % corners.length];
    const [x, z] = [(one.x + other.x) / 2, (one.z + other.z) / 2];
    if (![one, other, { x, z }].every((spot) => canStand(spot.x, spot.z))) {
      return [];
    }
    const [dx, dz] = [other.x - one.x, other.z - one.z];
    return [{ x, z, y: groundHeight(x, z) - 0.02, turn: Math.atan2(-dz, dx), long: Math.hypot(dx, dz) }];
  });
}

// One length, with a tower at its beginning and rounded teeth along the outside.
function shapeOf({ long }, wallColour) {
  const teeth = Math.max(3, Math.round(long / 0.1));
  return aged(
    mergeGeometries([
      sloping(long + 0.04, TALL, THICK, LEAN, wallColour, 0, 0, 0),
      box(long, 0.03, THICK - 0.03, LIMEWASH, 0, TALL * 0.82, 0),
      ...Array.from({ length: teeth }, (_, i) =>
        box(0.06, 0.07, 0.04, wallColour, ((i + 0.5) / teeth - 0.5) * long, TALL, THICK / 2 - 0.045),
      ),
      sloping(0.27, TALL + 0.13, 0.27, 0.025, wallColour, -long / 2, 0, 0),
      box(0.3, 0.035, 0.3, LIMEWASH, -long / 2, TALL + 0.13, 0),
    ]),
  );
}

function buildWall(plan, size) {
  const group = new Group();
  world.add(group);
  const lengths = lengthsOf(plan, size);
  const pieces = lengths.map((length) => {
    const mesh = addMesh(
      shapeOf(length, BRICK),
      builtMaterial,
      length.x,
      length.y,
      length.z,
      length.turn,
      group,
    );
    const { rows } = wallSoFar(siteOf(length), 0);
    return { mesh, rows, work: buildInRows(mesh, { rows, wall: 0, brick: 0.09 }) };
  });
  // Once it stands, all of it is one shape, which is quicker to draw.
  const whole = addMesh(
    mergeGeometries(
      pieces.map(({ mesh }) => {
        mesh.updateMatrix();
        return mesh.geometry.clone().applyMatrix4(mesh.matrix);
      }),
    ),
    builtMaterial,
    0,
    0,
    0,
    0,
    group,
  );
  return { group, size, lengths, pieces, whole, share: null };
}

/** Where the builders are, for src/movement/builders-at-work.js. */
export const siteOf = ({ x, y, z, turn, long }) => ({
  ...{ x, y, z, turn, wide: long, deep: THICK, high: TALL + 0.17, size: CITIZEN_SIZE, block: 1.2 },
});

// How much of the wall should be there by now, all through the season.
function goalOf(index, wall, x) {
  const work = cityWork();
  const now = work?.what === "wall" && work.city === index && !wall.broken;
  const share = now && landHasTurned(x) ? workDone(workAt(x), MONTH) : 0;
  return Math.min(
    1,
    wall.done + (now ? Math.min(0.98 - wall.done, WALL_A_SEASON * buildersFree()) * share : 0),
  );
}

/** Draws the walls of the cities that grow. Those that are cut down or that moved have none here. */
export function animateGreatWalls(seconds) {
  if (!state?.cities) {
    return;
  }
  state.cities.forEach((city, index) => {
    const wall = highWall(index);
    const shown = walls.get(index);
    if (!wall || city.at || city.dead || !(wall.broken || wall.done || cityWork()?.city === index)) {
      if (shown) {
        world.remove(shown.group);
        walls.delete(index);
      }
      return;
    }
    const size = wall.size ?? greatCityGoal(index);
    if (shown?.wall !== wall || Math.abs(shown.size - size) > 0.05) {
      if (shown) {
        world.remove(shown.group);
      }
      walls.set(index, { ...buildWall(cityPlans[index], size), wall });
    }
    const mine = walls.get(index);
    const goal = goalOf(index, wall, cityPlans[index].middle.x);
    const step = CATCHES_UP * seconds;
    mine.share = mine.share === null ? goal : mine.share + clamp(goal - mine.share, -step * 8, step);
    showWall(mine, wall);
  });
}

function showWall(mine, wall) {
  const { pieces, whole, share } = mine;
  const looks = wall.broken ? -wall.broken : share;
  if (looks === mine.looks) {
    return;
  }
  mine.looks = looks;
  whole.visible = looks >= 1;
  mine.now = null;
  pieces.forEach(({ mesh, work, rows }, i) => {
    if (whole.visible) {
      mesh.visible = false;
      return;
    }
    if (wall.broken) {
      const there = clamp(wall.broken * pieces.length - i, 0, 1);
      work.set(i % 3 === 1 ? Math.min(there, LEFT_BROKEN) : there);
      return;
    }
    const built = clamp(share * pieces.length - i, 0, 1);
    if (built > 0 && built < 1) {
      mine.now = { length: mine.lengths[i], number: i, built };
    }
    // The row that's being laid is drawn brick by brick with those who lay it.
    const { row } = wallSoFar({ ...siteOf(mine.lengths[i]), rows }, built);
    work.set(built >= 1 ? 1 : built > 0 ? (row + 0.001) / rows : 0);
  });
}

/** The length that somebody is building now: { index, length, number, built }. */
export const lengthsBeingBuilt = () =>
  [...walls].flatMap(([index, { now }]) => (now ? [{ index, ...now }] : []));
