// Families move onto the land beside a canal once there are fields on it. That's how the pharaoh gets more workers on purpose:
// there's room for more people in Egypt, the new ones have fields to work in, and the city nearby can send one more group. They
// eat as much as anybody from the day they come, so a pharaoh who opens more land than the store can feed will see them hungry.
import { roadOf, ROADS } from "../roads/roads.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { areaOfCanal, CANALS } from "./canals.js";
import { madeOf } from "./making-fields.js";

const AT_A_CANAL = 3; // hundreds of people who can live from the fields of an ordinary one
const WITHOUT_CANALS = 20; // hundreds of people, and then everything there is to do has somebody doing it
const MOST_GROUPS = 4; // from one city, because there's no room on the scroll for a fifth
// The city that the people beside each canal belong to.
const HOME = { wadi: 0, memphis: 1, fayum: 3, arm: 6, karnak: 4, sais: 5, edfu: 7 };

const livesFrom = (id) => {
  const road = roadOf(id);
  return road ? AT_A_CANAL * (ROADS[id].long ?? 1) * road.done * madeOf(road) : 0;
};
const among = (ids) => Math.floor(ids.reduce((sum, id) => sum + livesFrom(id), 0) + 1e-6);

/** How many hundreds more can work in a farming area. */
export const roomOnNewFields = (area) => among(CANALS.filter((id) => areaOfCanal(id) === area));
export const mostPeople = () => WITHOUT_CANALS + among(CANALS);

const ENOUGH = { families: 52, settlers: 20 }; // grain in the store at the new year
const LIKELY = 0.62;
const GOOD_HARVEST = 58;
const A_YEAR = 3; // hundreds of settlers

/** How many hundreds of people there will be more of after the flood. `change` is how the whole country grew in the last year. */
export function newPeople(change) {
  const { grain, people, lastYield } = state;
  const families =
    change > 0 && grain > ENOUGH.families && random() < LIKELY
      ? 1 + (lastYield >= GOOD_HARVEST ? 1 : 0) + (random() < 0.5 ? 1 : 0)
      : 0;
  const born = Math.max(0, Math.min(families, WITHOUT_CANALS - people));
  // Nobody moves to where people have just gone hungry.
  const settle = change > -0.02 && grain > ENOUGH.settlers ? Math.min(A_YEAR, among(CANALS)) : 0;
  return Math.max(0, Math.min(born + settle, mostPeople() - people));
}

/** One more group from a city whose canal has all its fields, if there's room for its seal. */
export const groupsWithSettlers = (city, groups) =>
  groups > 0 &&
  Object.keys(HOME).some((id) => HOME[id] === city && roadOf(id)?.done >= 1 && madeOf(roadOf(id)) >= 0.999)
    ? Math.max(groups, Math.min(MOST_GROUPS, groups + 1))
    : groups;
