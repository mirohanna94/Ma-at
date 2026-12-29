// An enemy who crosses the eastern desert on a road with wells that the pharaoh laid for his miners. They come out in the middle of
// Egypt, where nobody expects them, and sooner than by the border.
import { SEAMS } from "../map/mine-spots.js";
import { CITY_SPOTS } from "../map/geography.js";
import { MINE_ROADS } from "../map/mine-road-ids.js";
import { fill, isStanding, march } from "../invasion/enemies.js";
import { note } from "../rules/chronicle.js";
import { comeBackSurely } from "../rules/later.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { roadFacts } from "../roads/scenes.js";
import { waysIn } from "./mine-roads.js";
import { NOTES } from "./text.js";

const TAKES_IT = 0.55; // how likely it is that they come this way, if there is one
const GUARDED = 0.15;
const TEMPTS = 0.012; // how much likelier a march is, each season
const FROM_THE_EAST = ["kush", "coast"]; // the Libyans live on the other side of the river

export const roadTemptsThem = () => (waysIn().some((road) => !road.guard) ? TEMPTS : 0);

function cityBy(road) {
  const [x] = SEAMS[MINE_ROADS[road.id].to].track.at(-1);
  return CITY_SPOTS.map((spot, index) => ({ far: Math.abs(spot.x - x), index }))
    .filter(
      ({ index }) =>
        isStanding(state.cities[index]) && state.cities[index].stage < 2 && state.river?.i !== index,
    )
    .sort((one, other) => one.far - other.far)[0]?.index;
}

// Called once, when somebody has just set out and the forts haven't stopped them.
export function comeByMineRoad() {
  const [road] = waysIn().sort((one, other) => (one.guard ? 1 : 0) - (other.guard ? 1 : 0));
  if (
    !road ||
    march().byRoad ||
    !FROM_THE_EAST.includes(march().foe) ||
    random() >= (road.guard ? GUARDED : TAKES_IT)
  ) {
    return false;
  }
  return comeDown(road);
}

export function comeDown(road) {
  const city = cityBy(road);
  if (city === undefined) {
    return false;
  }
  Object.assign(march(), {
    city,
    mineRoad: road.id,
    byRoad: "byMine",
    seenBy: "border",
    at: state.turn + 1,
    inside: 0,
  });
  road.enemy = state.turn;
  note(fill(NOTES.byMine, roadFacts(road.id)), "bad");
  comeBackSurely("enemy-used-road", 5, { road: road.id });
  return true;
}

// Soldiers at the wells have to eat.
export function soldiersHere() {
  if (waysIn().some((road) => road.guard)) {
    state.grain = Math.max(0, state.grain - 1);
  }
}
