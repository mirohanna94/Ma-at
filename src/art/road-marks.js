// What the map shows of each road (src/roads/roads.js), a stretch at a time while it's being laid.
import { canalIsDug } from "./canals.js";
import { markMineCamp } from "./mine-camp.js";
import { craftSize } from "../rules/land.js";
import { metalDugAt, PLACE_OF } from "../mines/mines.js";
import { ROAD_LINES, roadAt, roadPieces, SPHINX_ROWS, sphinxPairs, STOPS } from "../map/road-lines.js";
import { unevenness } from "../map/land-spots.js";
import { isDry } from "../map/waters.js";
import { shownOf } from "../roads/road-progress.js";
import { sphinxAges, stageOf } from "../roads/sphinx-stages.js";
import { allRoads, kindOf, PAVED, roadBeingLaid, ROADS } from "../roads/roads.js";

const HEADS = { thebes: "ramSphinx", abydos: "pharaohSphinx" };
const LOST = 0.34; // of the pieces, before the sand is heaped on them
const LITTLE = { thebes: 0.58, abydos: 0.85 }; // how wide the road is, next to one through the desert

const CLEARED = 3; // pieces ahead of the road itself, where the ground is being made flat
const STAKES = 2; // every so many pieces there are two poles where it will run
const FORT_BEGINS = 0.1; // of the road before it's reached, its walls are begun
const ALMOST_THERE = 0.8; // from here on the camp at the mine is put up
const DOG = 0.3; // of the way along, the carvers made a joke

/** What a road looks like now, in as few letters as possible, to tell when it has to be marked again. */
export function roadLooks() {
  return allRoads()
    .filter(({ id }) => ROADS[id].kind !== "canal")
    .map((road) => {
      const share = shownOf(road);
      if (kindOf(road) !== "sphinx") {
        return (
          Math.round(roadPieces(road.id).length * share * 2) +
          "." +
          STOPS[kindOf(road)].map((stop) => share >= stop)
        );
      }
      return share < PAVED
        ? Math.round((roadPieces(road.id).length * share) / PAVED)
        : "s" +
            sphinxesOf(road)
              .map((age) => (stageOf(age) ?? "-")[0])
              .join("");
    })
    .join();
}

/** How old each sphinx of a road is (src/roads/road-progress.js), the two of a pair one after the other. */
export const sphinxesOf = (road) =>
  sphinxAges(sphinxPairs(road.id).length * 2, Math.max(0, shownOf(road) - PAVED) / (1 - PAVED));

export function markRoads(mark) {
  for (const road of allRoads()) {
    if (ROAD_LINES[road.id] && kindOf(road) !== "canal") {
      markRoad(mark, road);
    }
  }
}

// People are meant to dig there, and nobody has begun.
function nobodyYet(seam) {
  const metal = metalDugAt(seam);
  return !!metal && !craftSize(PLACE_OF[metal]);
}

// Where the road comes to a canal or one of the river's arms it goes on over a bridge. Seti had one like it carved on a wall at Karnak.
const wet = {};
const pieceAt = (id, i, x, z) =>
  (wet[id + i] ??= !isDry(x, z, 0.45)) || canalIsDug(x, z, 0.5)
    ? "roadBridge"
    : kindOf({ id }) === "sphinx"
      ? "roadPaved"
      : "roadLaid";

function markRoad(mark, road) {
  const { id, sand } = road;
  const done = shownOf(road);
  const kind = kindOf(road);
  const city = ROADS[id].city ?? ROADS[id].from;
  // The city that it runs through makes room for what has its own name on it.
  const name = (city === undefined ? "" : "city" + city + ".") + "laid" + id;
  const pieces = roadPieces(id);
  const laid = Math.round(pieces.length * Math.min(1, kind === "sphinx" ? done / PAVED : done));
  pieces.slice(0, laid).forEach(({ x, z, turn }, i) => {
    const hidden = unevenness(i, 4.4) < sand - LOST;
    if (!hidden) {
      mark(name + i, pieceAt(id, i, x, z), x, z, LITTLE[id] ?? 1, turn, 0.07);
    }
    if (sand > 0.2 && unevenness(i, 7.1) < sand) {
      mark(name + "sand" + i, "roadSand", x, z, (LITTLE[id] ?? 1) * (0.7 + sand * 0.5), i, 0.03);
    }
  });
  // Ahead of it the ground is dug down to something hard.
  if (laid && laid < pieces.length) {
    pieces.slice(laid, laid + CLEARED).forEach(({ x, z, turn }, i) => {
      mark(name + "cleared" + (laid + i), "roadCleared", x, z, LITTLE[id] ?? 1, turn, 0.05);
    });
  }
  // And all the way to where it will end, poles with a red cloth show where it's going to be.
  if (road === roadBeingLaid() && kind !== "sphinx") {
    for (let i = laid + (laid ? CLEARED : 0); i < pieces.length; i += STAKES - (i % STAKES)) {
      mark(name + "stakes" + i, "roadStakes", pieces[i].x, pieces[i].z, 0.8, pieces[i].turn);
    }
  }
  STOPS[kind].forEach((share, i) => {
    if (kind === "army" && done >= share - FORT_BEGINS && done < share) {
      const { x, z, turn, side } = roadAt(id, share);
      mark(name + "stop" + i, "roadFortBegun", x + side[0] * 1.3, z + side[1] * 1.3, 1, turn, 0.02);
    }
    if (done >= share) {
      const { x, z, turn, side } = roadAt(id, share);
      const out = kind === "army" ? 1.3 : 0.75;
      const [stopX, stopZ] = [x + side[0] * out, z + side[1] * out];
      if (sand >= 1) {
        mark(name + "stop" + i, kind === "army" ? "ruin" : "roadSand", stopX, stopZ, 1.4, turn);
      } else {
        mark(
          name + "stop" + i,
          kind === "army" ? "roadFort" : "roadWell",
          stopX,
          stopZ,
          kind === "army" ? 1 : 0.6,
          turn,
          0.02,
        );
        mark(name + "jars" + i, "waterStore", stopX - side[0] * 0.1 + 1, stopZ + 0.5, 0.55, i);
      }
    }
  });
  if (kind !== "sphinx" && laid > 1 && !ROADS[id].on) {
    markBeginning(mark, pieces[1], name);
  }
  // Where people already dig there is a camp of their own (markMine in land-marks.js).
  if (kind === "desert" && done > ALMOST_THERE && sand < 1 && nobodyYet(ROADS[id].to)) {
    markMineCamp(mark, name, pieces.at(-1), (done - ALMOST_THERE) / (1 - ALMOST_THERE));
  }
  if (kind === "sphinx") {
    markSphinxes(mark, road, name);
  }
}

// A gate where it leaves the city, and what is stored there for the people on the way.
function markBeginning(mark, { x, z, turn, side }, name) {
  const [aheadX, aheadZ] = [Math.cos(turn), -Math.sin(turn)];
  const put = (part, kind, along, out, size, more = 0) =>
    mark(
      name + part,
      kind,
      x + aheadX * along + side[0] * out,
      z + aheadZ * along + side[1] * out,
      size,
      turn + more,
      0.03,
    );
  put("gate", "roadGate", 0, 0, 0.8);
  put("jarsHere", "waterStore", 1.1, 0.75, 0.5);
  put("loads", "stoneHut", 1.3, -0.85, 0.62);
  put("donkeyA", "donkey", 1.7, 0.7, 0.42, 0.4);
  put("donkeyB", "donkey", 2, 0.85, 0.42, 1.9);
}

function markSphinxes(mark, road, name) {
  const { id, face, dogs, sand, taken } = road;
  const { size, out } = SPHINX_ROWS[id];
  const pairs = sphinxPairs(id);
  const ages = sphinxesOf(road);
  const dog = Math.floor(pairs.length * DOG);
  pairs.forEach(({ x, z, side }, i) => {
    for (const way of [-1, 1]) {
      const stage = stageOf(ages[i * 2 + (way > 0 ? 1 : 0)]);
      if (!stage) {
        continue;
      }
      const finished =
        face === "all" || (face === "two" && i === 2)
          ? "yourSphinx"
          : dogs && i === dog && way > 0
            ? "dogSphinx"
            : HEADS[id];
      const kind =
        taken || stage === "finished" ? finished : stage === "rough" ? "sphinxRough" : "sphinxHalf";
      const [sphinxX, sphinxZ] = [x + side[0] * way * out, z + side[1] * way * out];
      // Each pair looks across the road at the other.
      const facing = Math.atan2(-side[0] * way, -side[1] * way);
      mark(name + "sphinx" + i + way, kind, sphinxX, sphinxZ, size, facing, 0.04 - 0.1 * sand * size);
    }
  });
}
