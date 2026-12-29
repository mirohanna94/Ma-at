// What the map shows of each road (src/roads/roads.js), a stretch at a time while it's being laid.
import { ROAD_LINES, roadAt, roadPieces, SPHINX_ROWS, sphinxPairs, STOPS } from "../map/road-lines.js";
import { unevenness } from "../map/land-spots.js";
import { allRoads, kindOf, PAVED, ROADS } from "../roads/roads.js";

const HEADS = { thebes: "ramSphinx", abydos: "pharaohSphinx" };
const LOST = 0.34; // of the pieces, before the sand is heaped on them
const LITTLE = { thebes: 0.58, abydos: 0.85 }; // how wide the road is, next to one through the desert

export function markRoads(mark) {
  for (const road of allRoads()) {
    if (ROAD_LINES[road.id] && kindOf(road) !== "canal") {
      markRoad(mark, road);
    }
  }
}

function markRoad(mark, road) {
  const { id, done, sand } = road;
  const kind = kindOf(road);
  const city = ROADS[id].city;
  // The city that it runs through makes room for what has its own name on it.
  const name = (city === undefined ? "" : "city" + city + ".") + "laid" + id;
  const pieces = roadPieces(id);
  const laid = Math.round(pieces.length * Math.min(1, kind === "sphinx" ? done / PAVED : done));
  pieces.slice(0, laid).forEach(({ x, z, turn }, i) => {
    const hidden = unevenness(i, 4.4) < sand - LOST;
    if (!hidden) {
      mark(name + i, kind === "sphinx" ? "roadPaved" : "roadLaid", x, z, LITTLE[id] ?? 1, turn, 0.07);
    }
    if (sand > 0.2 && unevenness(i, 7.1) < sand) {
      mark(name + "sand" + i, "roadSand", x, z, (LITTLE[id] ?? 1) * (0.7 + sand * 0.5), i, 0.03);
    }
  });
  STOPS[kind].forEach((share, i) => {
    if (done >= share) {
      const { x, z, turn, side } = roadAt(id, share);
      const out = kind === "army" ? 1.3 : 0.9;
      const [stopX, stopZ] = [x + side[0] * out, z + side[1] * out];
      if (sand >= 1) {
        mark(name + "stop" + i, kind === "army" ? "ruin" : "roadSand", stopX, stopZ, 1.4, turn);
      } else {
        mark(name + "stop" + i, kind === "army" ? "roadFort" : "roadWell", stopX, stopZ, 1, turn, 0.02);
        mark(name + "jars" + i, "waterStore", stopX - side[0] * 0.1 + 1, stopZ + 0.5, 0.9, i);
      }
    }
  });
  if (kind === "sphinx") {
    markSphinxes(mark, road, name);
  }
}

function markSphinxes(mark, { id, done, face, dogs, sand }, name) {
  const { size, out } = SPHINX_ROWS[id];
  const pairs = sphinxPairs(id);
  const there = Math.round((pairs.length * Math.max(0, done - PAVED)) / (1 - PAVED));
  pairs.slice(0, there).forEach(({ x, z, turn, side }, i) => {
    for (const way of [-1, 1]) {
      const kind =
        face === "all" || (face === "two" && i === 2)
          ? "yourSphinx"
          : dogs && i === there - 1 && way > 0
            ? "dogSphinx"
            : HEADS[id];
      const [sphinxX, sphinxZ] = [x + side[0] * way * out, z + side[1] * way * out];
      // Each pair looks across the road at the other.
      const facing = Math.atan2(-side[0] * way, -side[1] * way);
      mark(name + "sphinx" + i + way, kind, sphinxX, sphinxZ, size, facing, 0.04 - 0.1 * sand * size);
    }
  });
}
