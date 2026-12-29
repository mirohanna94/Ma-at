// The canals that the builders dig (src/roads/roads.js): water in a bed of mud, and the green land that grows along it as the
// water gets further. When mud fills a canal its fields fade back into the desert.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh } from "three";
import { grassLooks } from "./fields.js";
import { groundHeight } from "./ground.js";
import { material } from "./shapes.js";
import { world } from "./stage.js";
import { waterMaterial } from "./water.js";
import { wearDown } from "./worn.js";
import { clamp, lerp } from "../lib/maths.js";
import { CANAL_HALF, insideCanal } from "../map/canal-lines.js";
import { freeLand, unevenness } from "../map/land-spots.js";
import { roadPieces } from "../map/road-lines.js";
import { endsAt, shownOf } from "../roads/road-progress.js";
import { roadOf } from "../roads/roads.js";
import { state } from "../rules/state.js";

const IDS = ["arm", "edfu"];
const GREEN = 2.35; // how far the fields reach on each side
const POND = { edfu: 7 }; // how many pieces at its end widen into a pond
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

// A strip along the canal. `wide(i, way)` is how far it reaches on each side.
function strip(pieces, height, look, wide) {
  const places = [];
  const shores = [];
  const order = [];
  pieces.forEach(({ x, z, side }, i) => {
    for (const way of [-1, 1]) {
      const far = wide(i, way);
      const [atX, atZ] = [x + side[0] * way * far, z + side[1] * way * far];
      places.push(atX, i ? height : -0.13, atZ);
      shores.push(way * far, far, 0);
    }
    if (i) {
      const at = i * 2;
      order.push(at - 2, at - 1, at, at - 1, at + 1, at);
    }
  });
  const shape = new BufferGeometry();
  shape.setAttribute("position", new Float32BufferAttribute(places, 3));
  shape.setAttribute("shore", new Float32BufferAttribute(shores, 3));
  shape.setAttribute(
    "normal",
    new Float32BufferAttribute(
      places.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  shape.setIndex(order);
  const mesh = new Mesh(shape, look);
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
    for (let z = -16; z < 2; z += SQUARE) {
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
    const water = waterMaterial({ shores: true, shallows: 0.3, foam: 0.06 });
    water.transparent = true;
    const last = pieces.length - 1;
    const uneven = (i, way) => {
      const at = i / 5;
      const step = Math.floor(at);
      return lerp(unevenness(step, way * 3.3), unevenness(step + 1, way * 3.3), at - step);
    };
    canals[id] = {
      pieces,
      green: strip(pieces, 0.076, grass, (i, way) => {
        const ends = Math.min(1, (i + 2) / 8, (last - i + 3) / 5);
        return GREEN * ends * (0.7 + uneven(i, way) * 0.45) + pondAt(id, i, last);
      }),
      land: landInside(id, pieces, grass),
      mud: strip(
        pieces,
        0.094,
        material("#8f7546", { side: DoubleSide }),
        (i) => CANAL_HALF + 0.14 + pondAt(id, i, last),
      ),
      water: strip(
        pieces,
        0.106,
        water,
        (i) => CANAL_HALF * (1 + 0.1 * Math.sin(i * 0.9)) + pondAt(id, i, last),
      ),
      dug: null,
      wet: 1,
    };
    canals[id].water.renderOrder = 1;
  }
}

const upTo = (mesh, pieces, share) => {
  const count = Math.max(0, Math.floor((pieces.length - 1) * clamp(share, 0, 1)));
  mesh.geometry.setDrawRange(0, count * 6);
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
    upTo(water, pieces, dug - 0.01);
    upTo(green, pieces, dug >= 1 ? 1 : dug - BEHIND);
    green.material.color.copy(grassLooks[0].color);
    green.material.opacity = canal.wet;
    green.visible &&= canal.wet > 0.02;
    const there = land.squares.findLastIndex(({ from }) => from < (dug >= 1 ? 2 : dug - BEHIND));
    land.geometry.setDrawRange(0, (there + 1) * 6);
    land.visible = there >= 0 && canal.wet > 0.02;
    water.material.opacity = clamp(canal.wet * 1.6, 0, 1);
    water.visible &&= canal.wet > 0.02;
  }
}

// Whether a canal has been dug here, so that nothing stands in the water.
export function canalRuns(x, z, margin = 0.6) {
  if (z > 1 || z < -17 || x < 30 || !state?.roads) {
    return false;
  }
  return IDS.some((id) => {
    const road = roadOf(id);
    if (!road) {
      return false;
    }
    const { pieces } = canals[id];
    const last = pieces.length * endsAt(road);
    return pieces.some(
      (piece, i) =>
        i < last && Math.hypot(piece.x - x, piece.z - z) < margin + pondAt(id, i, pieces.length - 1),
    );
  });
}

// What stands on the green land: crops, palms, and the houses of the people who got a field there.
export function markCanals(mark) {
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
        const out = way * (0.75 + chance * 0.95);
        const [atX, atZ] = [x + side[0] * out, z + side[1] * out];
        if (!freeLand(atX, atZ, 0.3)) {
          continue;
        }
        const name = `canal${id}.${i}.${way}`;
        const dry = chance < road.sand;
        if (i % 9 === (way > 0 ? 2 : 6)) {
          mark(
            name,
            dry ? "ruin" : chance > 0.5 ? "houseLow" : "houseAwning",
            atX,
            atZ,
            0.62,
            (chance - 0.5) * 0.4,
          );
        } else if (chance > 0.74 && !dry) {
          mark(
            name,
            chance > 0.87 ? "palmA" : "palmB",
            x + side[0] * way * 0.72,
            z + side[1] * way * 0.72,
            0.62,
            chance * 6,
          );
        } else if (dry) {
          mark(name, "weeds", atX, atZ, 0.6, chance * 6);
        } else if (state.season) {
          mark(name, state.season === 1 ? "wheatGreen" : "wheatRipe", atX, atZ, 0.75, chance * 6);
        }
      }
    });
  }
}
