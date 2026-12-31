// Lists what stands in the towns that come up by themselves (src/rules/settlements.js), for src/art/land-marks.js.
import { clamp, lerp, TAU } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { growingTownStandsOn } from "./growing-town-marks.js";
import { smallMark } from "./small-scenes.js";
import { insideSettlement, LAKE, openPlace, SETTLEMENT_SPOTS } from "../map/settlement-spots.js";
import {
  isCheering,
  LANDMARK_AT,
  livingSettlements,
  MOST_SETTLED,
  settlements,
} from "../rules/settlements.js";

const LANDMARKS = {
  buto: "landmarkButo",
  mendes: "landmarkMendes",
  busiris: "landmarkBusiris",
  heliopolis: "landmarkHeliopolis",
  crocodilopolis: "landmarkCrocodilopolis",
  hardai: "landmarkHardai",
  nekheb: "landmarkNekheb",
  ombos: "landmarkOmbos",
};
const HOUSES = ["houseLow", "houseAwning", "houseLow", "houseTall", "houseWhite"];
const HUT_UNTIL = 5;
const GOES_AFTER = 5; // seasons an empty town's temple still stands

// Farms make way for a town that grows over them.
export function townStandsOn(x, z) {
  return (
    livingSettlements().some((id) => insideSettlement(id, settlements()[id].size, x, z)) ||
    growingTownStandsOn(x, z)
  );
}

export function markSettlements(mark) {
  for (const [id, town] of Object.entries(settlements())) {
    markTown(mark, id, town);
  }
}

// Four houses, wall to wall, where there was one.
const LANE = [
  [-0.15, -0.14],
  [0.17, -0.15],
  [-0.17, 0.17],
  [0.15, 0.16],
];

function markTown(mark, id, town) {
  const { x, z, houses } = SETTLEMENT_SPOTS[id];
  const name = "settlement-" + id + ".";
  const size = Math.round(town.size);
  const most = Math.min(Math.round(town.most), houses.length);
  houses.slice(0, Math.max(size, most)).forEach((house, i) => {
    const lived = i < size;
    // The first families begin in reed huts, and build in brick once there are neighbours.
    const brick = town.size > HUT_UNTIL || i % 2 === 0;
    const kind = lived ? (brick ? HOUSES[Math.floor(house.chance * HOUSES.length)] : "hut") : "ruin";
    const turn = (house.chance - 0.5) * 0.16;
    LANE.forEach((_, one) => {
      // Neighbours don't build the same house.
      const other = lived && brick ? HOUSES[(HOUSES.indexOf(kind) + one * 2) % HOUSES.length] : kind;
      const [along, away] = LANE[one];
      smallMark(mark, house, [[along, away]], 0.5)(
        name + i + (one ? "~" + one : ""),
        other,
        house.x,
        house.z,
        0.86 + house.chance * 0.2,
        turn,
      );
    });
    if (lived) {
      mark(name + "yard" + i, "yard", house.x, house.z, 0.84);
      if (i % 5 === 2) {
        mark(
          name + "palm" + i,
          "palmA",
          house.x + 0.36,
          house.z - 0.3,
          0.55 + house.chance * 0.25,
          house.chance * TAU,
        );
      }
    }
  });
  if (town.landmark) {
    if (town.size || town.idle < GOES_AFTER) {
      const grown = clamp((town.size - LANDMARK_AT) / (MOST_SETTLED - LANDMARK_AT), 0, 1);
      mark(name + "landmark", LANDMARKS[id], x, z, lerp(0.86, 1.2, grown));
    } else {
      mark(name + "landmark", "drift", x, z, 1.5);
    }
  } else if (size > 2) {
    mark(name + "shrine", "shrine", x, z - 0.1, 0.72);
  }
  if (!size) {
    return;
  }
  const place = openPlace({ x, z });
  if (town.built) {
    mark(name + "built", town.built, place.x, place.z, 0.95);
  } else if (size > 3) {
    mark(name + "tree", "palmB", place.x, place.z, 0.8, 1);
  }
  if (isCheering(town)) {
    mark(name + "feast", "feastFlags", x - 0.2, z + 1.3);
  }
  OWN_THINGS[id]?.(mark, name, town, x, z);
}

const around = (count, reach, each) => {
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + unevenness(i, reach) * 0.8;
    each(i, Math.cos(angle) * reach, Math.sin(angle) * reach, angle);
  }
};

const OWN_THINGS = {
  // Papyrus grows all round Buto.
  buto(mark, name, town, x, z) {
    around(Math.min(14, Math.round(town.size)), 3.3, (i, dx, dz) =>
      mark(name + "reeds" + i, "reeds", x + dx, z + dz * 0.9, 0.8 + unevenness(i, 3) * 0.5),
    );
  },
  mendes(mark, name, town, x, z) {
    for (let i = 0; i < Math.min(7, town.size / 2); i++) {
      mark(
        name + "ram" + i,
        "ramAnimal",
        x - 1.2 + (i % 4) * 0.32,
        z + 1.9 + Math.floor(i / 4) * 0.34,
        1,
        i * 1.9,
      );
    }
  },
  crocodilopolis(mark, name, town) {
    if (!town.landmark) {
      return;
    }
    mark(name + "lakeEdge", "lakeEdge", LAKE.x, LAKE.z);
    mark(name + "lake", "lakeWater", LAKE.x, LAKE.z);
    around(9, LAKE.reach + 0.02, (i, dx, dz, angle) => {
      if (i % 3 === 0) {
        mark(name + "croc" + i, "crocodile", LAKE.x + dx * 0.88, LAKE.z + dz * 0.88, 1, angle + 0.6, 0.08);
      } else {
        mark(name + "reeds" + i, "reeds", LAKE.x + dx, LAKE.z + dz, 0.8);
      }
    });
  },
  hardai(mark, name, town, x, z) {
    for (let i = 0; i < Math.min(6, town.size / 2.5); i++) {
      const along = [-0.9, 0.5, -0.35, 1.9, -1.8, 0.1][i];
      mark(name + "dog" + i, "dog", x + along, z + 1.3 + (i % 3) * 0.38, 1.15, i * 2.1);
    }
  },
};
