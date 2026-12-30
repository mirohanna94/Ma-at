// The stones that families put up for the men who didn't come home from a war. Nobody orders them, and they cost the
// pharaoh nothing. They change no numbers: the map shows them, with the people who come to them.
import { CITIES } from "../text/cities.js";
import { MEMORIAL_NOTES } from "../text/memorials.js";
import { note } from "./chronicle.js";
import { state } from "./state.js";

const A_COSTLY_WAR = 40; // men
const SEASONS_A_YEAR = 3;

// Saves made before there were any have none. Each has the `city`, `at` if that city had moved, how many `men` it is for,
// and the `turn` and `reign` of the last ones.
export const memorials = () => state.memorials ?? [];

export function putUpMemorial(city, men) {
  const { at } = state.cities[city];
  const stone = memorials().find((one) => one.city === city && one.at === at);
  if (stone && men > 0) {
    Object.assign(stone, { men: stone.men + men, turn: state.turn, reign: state.reign });
    note(MEMORIAL_NOTES.more.replace("{city}", CITIES[city].n));
  } else if (men >= A_COSTLY_WAR) {
    state.memorials = [
      ...memorials(),
      { city, ...(at ? { at } : {}), men, turn: state.turn, reign: state.reign },
    ];
    note(MEMORIAL_NOTES.new.replace("{city}", CITIES[city].n));
  }
}

const yearsSince = ({ turn }) => (state.turn - turn) / SEASONS_A_YEAR;

// How many grown people come to a stone. Everybody comes at first, then only on the feast in the second month of the
// harvest, when families ate with their dead. After that one of them never stops coming.
export function mournersAt(stone, { season, month }) {
  const city = state.cities[stone.city];
  if (city.dead || city.held || city.at !== stone.at) {
    return 0;
  }
  const families = Math.min(7, 3 + Math.floor(stone.men / 35));
  const years = yearsSince(stone);
  if (years < 1) {
    return families;
  }
  const feast = season === 2 && month === 2;
  if (feast) {
    return Math.max(3, families - Math.floor(years / 4));
  }
  return years < 3 ? 2 : 1;
}

export const isFresh = (stone) => yearsSince(stone) < 1;
