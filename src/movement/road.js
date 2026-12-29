// The road along each bank. In front of a city it bends towards the river, round the walls and what stands beside them.
import { cityModels } from "../art/city-models.js";
import { clamp, lerp } from "../lib/maths.js";
import { NEW_WALL_X } from "../map/city-lots.js";
import { riverZ, workSpot } from "../map/geography.js";
import { fieldEdge, standsOnIsland } from "../map/river-shape.js";
import { landMemory } from "../rules/land.js";
import { state } from "../rules/state.js";

const FROM_FIELDS = 1.02;
const PAST_A_CITY = 0.14;
const OLD_WALLS = 2.3;
const BEND = 1.3;

// Yards beside the road that need the ground up to it: each function gives a list of { x, side }.
const yardsBeside = [];
const PAST_A_YARD = 1.3;
export const roadGoesRound = (places) => yardsBeside.push(places);

// How far the road is from the edge of the fields.
function fromFields(x, side) {
  const { cities } = landMemory();
  let bent = 0;
  state.cities.forEach((city, index) => {
    const model = cityModels[index];
    if (
      city.dead ||
      model.x === undefined ||
      model.z > riverZ(model.x) !== side > 0 ||
      standsOnIsland(model.x, model.z)
    ) {
      return;
    }
    const grown = cities[index].works?.length || cities[index].wall;
    const past = Math.abs(x - model.x) - (grown ? NEW_WALL_X + 0.3 : OLD_WALLS);
    bent = Math.max(bent, clamp(1 - past / BEND, 0, 1));
  });
  for (const yard of yardsBeside.flatMap((places) => places())) {
    if (yard.side === side) {
      bent = Math.max(bent, clamp(1 - (Math.abs(x - yard.x) - PAST_A_YARD) / BEND, 0, 1));
    }
  }
  return lerp(FROM_FIELDS, PAST_A_CITY, bent * bent * (3 - 2 * bent));
}

// The road runs between the river and the canal, so that nobody walks along in the water.
function awayFromCanal(x, side, away) {
  const canal = workSpot("canals");
  const canalAway = canal.z - riverZ(canal.x);
  const near = clamp(4.4 - Math.abs(x - canal.x), 0, 1);
  return side === Math.sign(canalAway)
    ? Math.min(away, away + near * (Math.abs(canalAway) - 0.95 - away))
    : away;
}

export const roadZ = (x, side) =>
  riverZ(x) + side * awayFromCanal(x, side, fieldEdge(x) + fromFields(x, side));
