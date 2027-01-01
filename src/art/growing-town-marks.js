// Lists what stands in the towns that grow out of what the pharaoh does (src/growing-towns/), for src/art/land-marks.js.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { farFromCanals } from "../map/canal-lines.js";
import { unevenness } from "../map/land-spots.js";
import { GROWING_SPOTS, insideGrowingTown } from "../map/growing-town-spots.js";
import {
  FULL_HELPER,
  FULL_TOWN,
  growingTown,
  growingTowns,
  wellOf,
  isGrownCity,
  livingGrowingTowns,
  wayOf,
} from "../growing-towns/store.js";
import { GOD_OF_HOME } from "../text/god-facets.js";
import { outInRedSea } from "../map/waters.js";
import { state } from "../rules/state.js";
import { smallMark } from "./small-scenes.js";

// The hall in the middle and the yards among the houses, by the guild next to it or by why it is there.
const LOOKS = {
  soldiers: ["hallSoldiers", "yardSoldiers"],
  merchants: ["hallWhite", "yardMerchants"],
  scribes: ["hallWhite", "yardScrolls"],
  builders: ["hallStone", "yardStone"],
  artists: ["hallStone", "yardCarvers"],
  smiths: ["hallMetal", "yardMetal"],
  miners: ["hallMetal", "yardMine"],
  woodcutters: ["hallStone", "yardTimber"],
  boatmen: ["hallWhite", "yardBoats"],
  keepers: ["hallWhite", "yardTombs"],
  physicians: ["hallGreen", "yardHerbs"],
  winemakers: ["hallCloth", "yardVines"],
  papyrusmakers: ["hallGreen", "yardPapyrus"],
  weavers: ["hallCloth", "yardCloth"],
  canal: ["hallGranary", "yardFarm"],
  mine: ["hallMine", "yardMine"],
  wood: ["hallTimber", "yardTimber"],
  stop: ["hallCaravans", "yardCaravans"],
  fort: ["hallFort", "yardSoldiers"],
};
export const lookOf = (id) => LOOKS[growingTown(id)?.trade ?? wayOf(id)];

const HOUSES = ["houseLow", "houseAwning", "houseLow", "houseTall", "houseWhite"];
const TEMPLE_PARTS = [-0.85, -0.12, 0.66]; // along the way in, from the back
const TEMPLE_SIZE = 0.86;
const GOD_COMES_WITH = 2; // parts of the temple
const HUT_UNTIL = 4;
const HALL_FROM = 3;
const HALL_FALLS_AFTER = 9; // seasons that nobody has lived there
const ONE_IN = 4; // plots is a yard, and not houses
const GOVERNOR_PLOT = 1; // beside the hall
// Four houses, wall to wall, on each plot.
const LANE = [
  [-0.15, -0.14],
  [0.17, -0.15],
  [-0.17, 0.17],
  [0.15, 0.16],
];

/** Farms and wild plants make way for a town that grows over them. */
export const growingTownStandsOn = (x, z) =>
  livingGrowingTowns().some((id) => insideGrowingTown(id, growingTown(id).size, x, z));

/** The same, but ruins count too, because nobody sows among them. */
export const growingTownWasBuiltOn = (x, z) => {
  const towns = growingTowns();
  for (const id in towns) {
    const plots = Math.max(towns[id].size, towns[id].most);
    if (plots > 0 && insideGrowingTown(id, plots, x, z)) {
      return true;
    }
  }
  return false;
};

export function markGrowingTowns(mark) {
  for (const id in growingTowns()) {
    markTown(mark, id, growingTown(id));
  }
}

// The shrine at the back, the hall in front of it and the gate in front of that, in the order in which the people build them. It
// stays when they have gone, until the sand has covered it.
function markTemple(mark, name, id, { god, temple = 0 }) {
  if (!temple) {
    return;
  }
  const { x, z, side } = GROWING_SPOTS[id].temple;
  const hall = god.name === "hathor" ? "townTempleHathor" : "townTempleHall";
  ["townShrine", hall, "townTempleGate"].slice(0, temple).forEach((kind, part) => {
    mark(name + "temple" + part, kind, x, z + TEMPLE_PARTS[part], TEMPLE_SIZE);
  });
  const figure = "townGod-" + god.name;
  if (temple >= GOD_COMES_WITH) {
    // On the side away from the houses, so that nobody walks into him.
    mark(name + "god", figure, x + side * 0.62, z + 1.12, GOD_OF_HOME.includes(god.name) ? 0.62 : 0.7);
  }
}

// First a ring of earth and a growing heap of sand beside it. Once they've reached water there is a pool and a well with a long arm,
// and every season after that something more is planted. It dries out when nobody is left to lift the water.
const PLANTED = [
  ["garden", 1.35, 0.1, 0.8],
  ["palmB", -0.75, 0.75, 0.6],
  ["garden", 0.45, 1.15, 0.8],
  ["palmA", 1.05, -0.75, 0.62],
  ["garden", -0.6, 1.3, 0.75],
  ["palmB", 0.2, -0.95, 0.5],
];
function markPool(mark, name, id, { water, size }) {
  const { pool } = GROWING_SPOTS[id];
  if (!water || !pool) {
    return;
  }
  const put = (part, kind, along, away, big, turn = 0) =>
    mark(name + part, kind, pool.x + along, pool.z + away, big, turn);
  put("poolEdge", "lakeEdge", 0, 0, 0.62);
  if (!wellOf(id)) {
    for (let i = 0; i <= water.dug; i++) {
      put("dug" + i, "spoil", -1.15 + i * 0.12, -0.4 + i * 0.55, 0.7 + i * 0.1, i);
    }
    return;
  }
  if (size > 0) {
    put("pool", "lakeWater", 0, 0, 0.62);
    put("reeds0", "reeds", -0.42, -0.42, 0.7);
    put("reeds1", "reeds", 0.5, -0.32, 0.6);
    const seasons = state.turn - (water.since ?? 0);
    PLANTED.slice(0, seasons + 1).forEach(([kind, along, away, big], i) =>
      put("planted" + i, kind, along, away, big, kind === "garden" ? 0 : i),
    );
  }
  put("well", "well", -1.15, 0.05, 0.8);
}

function markTown(mark, id, town) {
  const { x, z, houses } = GROWING_SPOTS[id];
  const name = "growing-" + id + ".";
  const [hall, yard] = lookOf(id);
  const size = Math.round(town.size);
  const plots = Math.min(houses.length, Math.max(size, Math.round(town.most)));
  const full = clamp(town.size / (wayOf(id) === "helper" ? FULL_HELPER : FULL_TOWN), 0, 1);
  const governed = isGrownCity(id);
  houses.slice(0, plots).forEach((plot, i) => {
    const lived = i < size;
    const turn = (plot.chance - 0.5) * 0.12;
    if (governed && lived && i === GOVERNOR_PLOT) {
      mark(name + "governor", "governorHouse", plot.x, plot.z, 0.62);
      return;
    }
    if (i % ONE_IN === 2) {
      if (lived) {
        mark(name + "work" + i, yard, plot.x, plot.z, 0.72);
      } else {
        mark(name + "sand" + i, "drift", plot.x, plot.z, 0.7 + plot.chance * 0.3, plot.chance * TAU);
      }
      return;
    }
    const brick = town.size > HUT_UNTIL || i % 2 === 0;
    const kind = lived ? (brick ? HOUSES[Math.floor(plot.chance * HOUSES.length)] : "hut") : "ruin";
    LANE.forEach(([along, away], one) => {
      const other = lived && brick ? HOUSES[(HOUSES.indexOf(kind) + one * 2) % HOUSES.length] : kind;
      smallMark(mark, plot, [[along, away]], 0.5)(
        name + i + "~" + one,
        other,
        plot.x,
        plot.z,
        0.86 + plot.chance * 0.2,
        turn,
      );
    });
    if (lived) {
      mark(name + "yard" + i, "yard", plot.x, plot.z, 0.84);
    }
  });
  if (town.most >= HALL_FROM && (town.size || town.idle < HALL_FALLS_AFTER)) {
    mark(name + "hall", hall, x, z, lerp(0.6, 0.86, full));
  } else if (!town.size) {
    mark(name + "hall", "drift", x, z, 1.4);
  }
  markTemple(mark, name, id, town);
  markPool(mark, name, id, town);
  if (!size) {
    return;
  }
  // Trees in front of the houses, more of them the longer people have lived there.
  for (let i = 0; i < Math.min(4, Math.floor(size / 4)); i++) {
    const side = i % 2 ? 1 : -1;
    const palmX = x + side * (0.95 + Math.floor(i / 2) * 0.9);
    const palmZ = z + 3.1 - Math.floor(i / 2) * 0.15;
    if (farFromCanals(palmX, palmZ) < 0.7 || outInRedSea(palmX, palmZ) > -0.4) {
      continue;
    }
    mark(
      name + "palm" + i,
      wayOf(id) === "wood" ? "youngAcacia" : i % 3 ? "palmA" : "palmB",
      palmX,
      palmZ,
      0.55 + unevenness(i, x) * 0.25,
      unevenness(x, i) * TAU,
    );
  }
}
