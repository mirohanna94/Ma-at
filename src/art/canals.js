// The canals that the builders dig (src/roads/roads.js): water in a bed of mud, and the green land that grows along it as the
// water gets further. When mud fills a canal its fields fade back into the desert.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { makeMouth } from "./river-mouths.js";
import { grassLooks } from "./fields.js";
import { makeGreenLand } from "./green-land.js";
import { growingTownWasBuiltOn } from "./growing-town-marks.js";
import { groundHeight } from "./ground.js";
import { animateSideDitches, ditchHouses, ditchRuns, shownDitches } from "./side-ditches.js";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { waterMaterial } from "./water.js";
import { wearDown } from "./worn.js";
import { clamp, lerp } from "../lib/maths.js";
import { CANAL_HALF, CANAL_LINES, insideCanal } from "../map/canal-lines.js";
import {
  AT_RIVER,
  byRiverEdge,
  currentAt,
  fadesFrom,
  joinsArms,
  alongFrom,
  atArm,
  leavesRiver,
  lengthsOf,
  mouthReach,
  withoutMouth,
} from "../map/mouth-lines.js";
import { freeLand, unevenness } from "../map/land-spots.js";
import { DITCH_CANAL, DITCH_LINES, nearDitch } from "../map/ditch-lines.js";
import { TOWN_CANAL_LINES, TOWN_CANALS } from "../map/town-canal-lines.js";
import { alongTrack } from "../map/desert-spots.js";
import { riverZ } from "../map/geography.js";
import { fieldEdge } from "../map/river-shape.js";
import { roadPieces } from "../map/road-lines.js";
import { isDry, PLACE_OF, seamOf } from "../mines/mines.js";
import { roadZ } from "../movement/road.js";
import { endsAt, fieldsNow, shownOf } from "../roads/road-progress.js";
import { allRoads, kindOf, roadOf } from "../roads/roads.js";
import { craftSize } from "../rules/land.js";
import { state } from "../rules/state.js";

const IDS = [...Object.keys(CANAL_LINES), ...Object.keys(TOWN_CANAL_LINES)];
const GREEN = 2.35; // how far the fields reach on each side
// How many pieces at its end widen into a pond. A town in the desert lives around its own.
const POND = {
  ...{ edfu: 7, wadi: 8, sais: 6, karnak: 7, fayum: 7 },
  ...Object.fromEntries(Object.keys(TOWN_CANAL_LINES).map((id) => [id, 6])),
  "to:mine:west": 0, // between a mine and a well there is only room for the canal itself
};
const BEHIND = 0.07; // the fields are a little way behind the water
const GROWS = 0.16; // of its length, in a second
const canals = {}; // { green, land, mud, water, dug, wet }: `dug` and `wet` are what is shown now

// Just above the ground around it, and below the floor of a city that grows over it.
const known = new Map();
const NEAR = [
  [0, 0],
  [0.5, 0],
  [-0.5, 0],
  [0, 0.5],
  [0, -0.5],
];
function over(x, z) {
  const key = Math.round(x * 100) + "," + Math.round(z * 100);
  if (!known.has(key)) {
    known.set(key, Math.max(...NEAR.map(([dx, dz]) => groundHeight(x + dx, z + dz))) + 0.022);
  }
  return Math.max(0.071, known.get(key));
}

// The strips of grass along the river lie a little higher.
const overGrass = (x, z) =>
  Math.abs(z - riverZ(x)) < fieldEdge(x) + 0.12 ? Math.max(0.0875, over(x, z)) : over(x, z);

// A strip along the canal. `wide(i, way)` is how far it reaches on each side.
function strip(pieces, height, look, wide, mouth) {
  const places = [];
  const shores = [];
  const order = [];
  // Where it leaves the river its mouth is drawn by itself (river-mouths.js).
  const points = pieces.map(({ x, z }) => [x, z]);
  const line = (mouth ? withoutMouth(points) : points).map(([x, z]) => ({ x, z }));
  const clear = fadesFrom(line.map(({ x, z }) => [x, z]));
  const solid = [];
  const currents = [];
  const fromRiver = leavesRiver(points);
  const along = lengthsOf(
    line.map(({ x, z }) => [x, z]),
    fromRiver ? AT_RIVER.join : 0,
  );
  const more = line.length - pieces.length;
  line.forEach(({ x, z }, i) => {
    const piece = Math.max(0, i - more);
    const { side } = pieces[piece];
    for (const way of [-1, 1]) {
      let far = wide(piece, way);
      // No field reaches over the bank of the river.
      while (mouth && far > 0.6 && byRiverEdge(x + side[0] * way * far, z + side[1] * way * far)) {
        far *= 0.92;
      }
      const [atX, atZ] = [x + side[0] * way * far, z + side[1] * way * far];
      places.push(atX, i || more ? height : -0.13, atZ);
      solid.push(1, 1, 1, clear[i]);
      shores.push(way * far, far, 0);
      currents.push(...currentAt(along[i], way * far, far, fromRiver));
    }
    if (i) {
      const at = i * 2;
      order.push(at - 2, at - 1, at, at - 1, at + 1, at);
    }
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setAttribute("current", new Float32BufferAttribute(currents, 4));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      places.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  shape.setAttribute("color", new Float32BufferAttribute(solid, 4));
  shape.setIndex(order);
  const mesh = new Mesh(shape, look);
  mesh.more = more;
  mesh.receiveShadow = true;
  mesh.visible = false;
  world.add(mesh);
  return mesh;
}

// The land between the canal and the river, in small squares, each as soon as the water has come past it.
const SQUARE = 0.25;
function landInside(id, pieces, look) {
  const squares = [];
  const xs = pieces.map(({ x }) => x);
  for (let x = Math.min(...xs); x < Math.max(...xs); x += SQUARE) {
    // Between the canal and the middle of the river there.
    const zs = [...pieces.filter((piece) => Math.abs(piece.x - x) < 1).map(({ z }) => z), riverZ(x)];
    const start = SQUARE * Math.floor((Math.min(...zs) - 1) / SQUARE);
    for (let z = start; z < Math.max(...zs) + 1; z += SQUARE) {
      const edge = 0.9 + Math.sin(z * 1.3) * 0.45 + Math.sin(z * 3.1) * 0.2;
      const past = POND[id] && x < pieces.at(-1).x + edge;
      if (!past && insideCanal(id, x + SQUARE / 2, z + SQUARE / 2)) {
        const far = pieces.map((piece) => Math.hypot(piece.x - x, piece.z - z));
        const nearest = Math.min(...far);
        if (nearest > 0.75) {
          // Uneven, so that the green doesn't come on in a straight line.
          const late = nearest * 0.7 + Math.sin(x * 1.9) + Math.sin(z * 2.3 + x);
          squares.push({ x, z, from: (far.indexOf(nearest) + late) / pieces.length });
        }
      }
    }
  }
  squares.sort((one, other) => one.from - other.from);
  const places = squares.flatMap(({ x, z }) =>
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ].flatMap(([a, b]) => [x + a * SQUARE, over(x + a * SQUARE, z + b * SQUARE), z + b * SQUARE]),
  );
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      places.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  const mesh = new Mesh(shape, look);
  mesh.receiveShadow = true;
  mesh.squares = squares;
  world.add(mesh);
  return mesh;
}

// How much wider the water is here than elsewhere along the canal.
function pondAt(id, i, last) {
  const share = POND[id] ? (last - i) / POND[id] : 1;
  return share < 1 ? 0.95 * Math.sqrt(Math.sin(Math.PI * clamp(share, 0, 1))) - 0.3 * (1 - share) ** 6 : 0;
}

export function buildCanals() {
  for (const id of IDS) {
    const pieces = roadPieces(id);
    const grass = wearDown(material("#5d7a35", { side: DoubleSide, transparent: true }), { strength: 1.3 });
    const water = waterMaterial({
      shores: true,
      shallows: 0.3,
      foam: 0.035,
      narrow: true,
      runs: true,
      sand: "#8f7b52",
    });
    water.vertexColors = true; // it fades into the river
    water.transparent = true;
    water.depthWrite = false;
    const last = pieces.length - 1;
    const uneven = (i, way) => {
      const at = i / 5;
      const step = Math.floor(at);
      return lerp(unevenness(step, way * 3.3), unevenness(step + 1, way * 3.3), at - step);
    };
    const ends = (way) => [
      Math.min(...pieces.map((piece) => piece[way])) - 4,
      Math.max(...pieces.map((piece) => piece[way])) + 4,
    ];
    canals[id] = {
      pieces,
      box: { x: ends("x"), z: ends("z") },
      green: strip(
        pieces,
        0.076,
        grass,
        (i, way) => {
          const ends = Math.min(1, (i + 2) / 8, (last - i + 3) / 5);
          return GREEN * ends * (0.7 + uneven(i, way) * 0.45) + pondAt(id, i, last);
        },
        true,
      ),
      land: landInside(id, pieces, grass),
      mud: strip(
        pieces,
        0.094,
        wearDown(material("#6b5136", { side: DoubleSide }), { strength: 1.2 }),
        (i) => CANAL_HALF + 0.07 + pondAt(id, i, last),
        true,
      ),
      water: strip(
        pieces,
        0.106,
        water,
        (i) => CANAL_HALF * (1 + 0.1 * Math.sin(i * 0.9) * clamp((i - 10) / 8, 0, 1)) + pondAt(id, i, last),
        true,
      ),
      dug: null,
      wet: 1,
    };
    canals[id].water.renderOrder = 0.5; // the flood comes over it
    const points = pieces.map(({ x, z }) => [x, z]);
    canals[id].mouth = leavesRiver(points)
      ? makeMouth(points, { half: CANAL_HALF, edge: 0.07, look: water })
      : [];
    // At either end it may open into an arm of the river.
    canals[id].joins = joinsArms(points).map((one, end) =>
      one
        ? makeMouth(one, {
            half: CANAL_HALF,
            edge: 0.07,
            look: water,
            at: atArm(),
            along: alongFrom(points, end),
          })
        : [],
    );
  }
}

/** The canals whose land is shown, with their fields (green-land.js) and the share of them that should be made by now. */
export const canalsWithFields = () =>
  IDS.filter((id) => canals[id].richer && roadOf(id) && canals[id].wet > 0.5).map((id) => {
    const road = roadOf(id);
    return { id, road, plots: canals[id].richer.plots, share: fieldsNow(road) };
  });

const upTo = (mesh, pieces, share) => {
  const count = Math.max(0, Math.floor((pieces.length - 1) * clamp(share, 0, 1)));
  mesh.geometry.setDrawRange(0, Math.max(0, count + mesh.more) * 6);
  mesh.visible = count > 0;
};

export function animateCanals(seconds) {
  for (const id of IDS) {
    const canal = canals[id];
    const road = roadOf(id);
    const done = road ? shownOf(road) : 0;
    const wet = 1 - (road?.sand ?? 0);
    // A game that has just been opened shows it as it is.
    canal.dug = canal.dug === null ? done : canal.dug + clamp(done - canal.dug, -1, GROWS * seconds);
    canal.wet += clamp(wet - canal.wet, -GROWS * seconds, GROWS * seconds);
    const { green, land, mud, water, pieces, dug } = canal;
    upTo(mud, pieces, dug);
    upTo(water, pieces, dug >= 1 ? 1 : dug - 0.01);
    upTo(green, pieces, dug >= 1 ? 1 : dug - BEHIND);
    green.material.color.copy(grassLooks[0].color);
    green.material.opacity = canal.wet;
    green.visible &&= canal.wet > 0.02;
    const there = land.squares.findLastIndex(({ from }) => from < (dug >= 1 ? 2 : dug - BEHIND));
    land.geometry.setDrawRange(0, (there + 1) * 6);
    land.visible = there >= 0 && canal.wet > 0.02;
    water.material.opacity = clamp(canal.wet * 1.6, 0, 1);
    water.visible &&= canal.wet > 0.02;
    const [begins, ends] = canal.joins;
    for (const [meshes, there] of [
      [canal.mouth, dug > 0.02],
      [begins, dug > 0.02],
      [ends, dug >= 1],
    ]) {
      meshes.forEach((mesh, i) => (mesh.visible = there && (i > 0 || canal.wet > 0.02)));
    }
    if (canal.richer || dug > 0) {
      green.visible = land.visible = false;
      const hasDitches = id === DITCH_CANAL;
      if (hasDitches) {
        animateSideDitches(road, seconds, { over });
      }
      const last = pieces.length - 1;
      const withPonds = () => pieces.map((piece, i) => ({ ...piece, pond: pondAt(id, i, last) }));
      canal.richer ??= makeGreenLand(id, withPonds(), overGrass, somethingStands(id));
      if (canal.fieldsOf !== road) {
        // A game that has just been opened shows the fields that there are.
        canal.fieldsOf = road;
        const made = road ? Math.round(fieldsNow(road) * canal.richer.plots.length) : 0;
        canal.richer.plots.forEach((plot, i) => (plot.stage = i < made ? 1 : 0));
      }
      const ditches = hasDitches ? shownDitches() : [];
      const shown = { canal: dug, wet: canal.wet, ditches, season: state.season };
      canal.richer.animate(seconds, shown);
    }
  }
}

// The houses along a canal, so that no crop grows through a floor.
const hasHouse = (i, way) => i >= 5 && i % 9 === (way > 0 ? 2 : 6);
const besidePiece = ({ x, z, side }, i, way) => {
  const out = way * (0.75 + unevenness(i * 1.7, way + 4) * 0.95);
  return [x + side[0] * out, z + side[1] * out];
};
const isByDitch = (id, x, z) =>
  id === DITCH_CANAL && DITCH_LINES.some((_, at) => nearDitch(at, x, z).far < 0.9);
/** Where a house stands along a canal or a ditch of it, or could stand one day. */
export const housesAlong = (id) => [
  ...canals[id].pieces.flatMap((piece, i) =>
    [-1, 1]
      .filter((way) => hasHouse(i, way))
      .map((way) => besidePiece(piece, i, way))
      .filter(([x, z]) => !isByDitch(id, x, z)),
  ),
  ...(id === DITCH_CANAL ? ditchHouses().map(({ x, z }) => [x, z]) : []),
];
function somethingStands(id) {
  const { pieces } = canals[id];
  const last = pieces.length - 1;
  const houses = housesAlong(id);
  // Where one canal branches off another, no crop of either stands in the water of the other.
  const branches = Object.keys(TOWN_CANALS)
    .filter((one) => one !== id && (TOWN_CANALS[one].after === id || TOWN_CANALS[id]?.after === one))
    .concat(TOWN_CANALS[id]?.after in CANAL_LINES ? [TOWN_CANALS[id].after] : []);
  const joined = branches.flatMap((one) => roadPieces(one));
  const wide = pieces.map(({ x, z }, i) => mouthReach(x, z, CANAL_HALF) + pondAt(id, i, last));
  return (x, z, margin) =>
    byRiverEdge(x, z) ||
    houses.some(([atX, atZ]) => Math.abs(atX - x) < 0.36 + margin && Math.abs(atZ - z) < 0.36 + margin) ||
    joined.some((piece) => Math.hypot(piece.x - x, piece.z - z) < CANAL_HALF + 0.2) ||
    pieces.some((piece, i) => Math.hypot(piece.x - x, piece.z - z) < wide[i]);
}

// Whether a canal has been dug here, so that nothing stands in the water.
export const canalRuns = (x, z, margin = 0.6) => reaches(x, z, margin, endsAt);
// Whether its water or its digging has already come this far.
export const canalIsDug = (x, z, margin) => reaches(x, z, margin, shownOf);

/** The nearest dry place up or down the river from here, for somebody who would stand in a canal. */
const STEP = 0.1;
export function besideCanals(x, z, margin = 0.62) {
  for (let i = 0; i < 40; i++) {
    const at = x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * STEP;
    if (!canalRuns(at, z, margin)) {
      return at;
    }
  }
  return x;
}

function reaches(x, z, margin, howFar) {
  if (!state?.roads) {
    return false;
  }
  if (roadOf(DITCH_CANAL) && ditchRuns(x, z, margin)) {
    return true;
  }
  return IDS.some((id) => {
    const road = roadOf(id);
    if (!road) {
      return false;
    }
    const { pieces, box } = canals[id];
    if (x < box.x[0] || x > box.x[1] || z < box.z[0] || z > box.z[1]) {
      return false;
    }
    const last = pieces.length * howFar(road);
    return pieces.some(
      (piece, i) =>
        i < last && Math.hypot(piece.x - x, piece.z - z) < margin + pondAt(id, i, pieces.length - 1),
    );
  });
}

// What stands on the green land: crops, palms, and the houses of the people who got a field there.
export function markCanals(mark) {
  // The road along the river goes over each canal on a bridge.
  for (const id of IDS.filter(roadOf)) {
    const { pieces } = canals[id];
    if (!leavesRiver([[pieces[0].x, pieces[0].z]])) {
      continue;
    }
    const side = Math.sign(pieces[5].z - riverZ(pieces[5].x));
    const fromRoad = ({ x, z }) => Math.abs(z - roadZ(x, side));
    const { x, z } = pieces.reduce((best, piece) => (fromRoad(piece) < fromRoad(best) ? piece : best));
    if (canalIsDug(x, z, 0.5)) {
      mark(`canalRoad${id}`, "roadBridge", x, z, 0.95, 0, 0.07);
    }
  }
  // So do the roads that the pharaoh has laid.
  for (const { id: road, done } of allRoads().filter((one) =>
    ["desert", "army", "wood"].includes(kindOf(one)),
  )) {
    const pieces = roadPieces(road);
    pieces.slice(0, Math.floor(done * pieces.length)).forEach(({ x, z, turn }, i) => {
      if (canalIsDug(x, z, 0.5)) {
        mark(`canalUnder${road}.${i}`, "roadBridge", x, z, 0.95, turn, 0.07);
      }
    });
  }
  // The donkeys from the mines still have to get to the river.
  for (const [metal, place] of Object.entries(PLACE_OF)) {
    if (!craftSize(place) || isDry(metal)) {
      continue;
    }
    for (const { x, z, dx, dz } of alongTrack(seamOf(metal).track, 0.5)) {
      if (canalIsDug(x, z, 0.5)) {
        const name = `canalBridge${x.toFixed(1)}.${z.toFixed(1)}`;
        mark(name, "roadBridge", x, z, 0.8, -Math.atan2(dz, dx), 0.07);
      }
    }
  }
  for (const id of IDS) {
    const road = roadOf(id);
    if (!road) {
      continue;
    }
    const { pieces } = canals[id];
    const share = road.done >= 1 ? 1 : road.done - BEHIND;
    pieces.forEach(({ x, z, side }, i) => {
      if (i < 5 || i > pieces.length * share || pondAt(id, i, pieces.length - 1) > 0.1) {
        return;
      }
      for (const way of [-1, 1]) {
        const chance = unevenness(i * 1.7, way + 4);
        const [atX, atZ] = besidePiece(pieces[i], i, way);
        if (
          isByDitch(id, atX, atZ) ||
          !freeLand(atX, atZ, 0.3) ||
          canalIsDug(atX, atZ, 0.6) ||
          growingTownWasBuiltOn(atX, atZ)
        ) {
          continue;
        }
        const name = `canal${id}.${i}.${way}`;
        const dry = chance < road.sand;
        if (hasHouse(i, way)) {
          mark(
            name,
            dry ? "ruin" : chance > 0.5 ? "houseLow" : "houseAwning",
            atX,
            atZ,
            0.62,
            (chance - 0.5) * 0.4,
          );
        } // green-land.js grows everything else there
      }
    });
  }
  if (roadOf(DITCH_CANAL)) {
    for (const { x, z, kind, turn, index, needs } of ditchHouses()) {
      if ((roadOf(DITCH_CANAL).ditches?.[index]?.green ?? 0) >= needs) {
        mark(`canalDitch${index}.${kind}`, kind, x, z, 0.74, turn);
      }
    }
  }
}
