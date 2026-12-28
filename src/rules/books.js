// The sacred scrolls: which city keeps them, who looks after them, what reading them does to somebody, and the scroll the
// pharaoh has had made for their own grave.
import { stranger } from "../matters/tools.js";
import { CITIES } from "../text/cities.js";
import { passage } from "../text/coming-forth.js";
import { KEEPER, OWN } from "../text/house-of-life.js";
import { pullKing, pullPerson } from "./nature.js";
import { rollTraits } from "./random.js";
import { state } from "./state.js";

const indexOf = (id) => CITIES.findIndex((city) => city.id === id);
export const ABYDOS = indexOf("abd");
export const GOLD_FOR_A_SCROLL = 3;
export const GAPS = 3;
const DOUBTING = 3;

// Made the first time anybody asks. Older saves have none.
export function books() {
  state.books = state.books || { at: ABYDOS };
  return state.books;
}

const openCity = (index) => !state.cities[index].dead && !state.cities[index].held;

export const booksAreIn = (cityIndex) => books().at === cityIndex;
export const booksLeft = (cityIndex) => cityIndex === ABYDOS && !booksAreIn(ABYDOS);

// Where the scrolls could be taken from where they are.
export const citiesForBooks = () =>
  Object.keys(KEEPER_PLACES)
    .map(indexOf)
    .filter((index) => index !== books().at && openCity(index));
const KEEPER_PLACES = { hrm: 1, wst: 1, mem: 1, bub: 1 };

export function moveBooks(cityIndex) {
  const store = books();
  store.at = cityIndex;
  store.moves = (store.moves || 0) + 1; // so that news about an earlier move can be told apart
  return store.moves;
}

export function keeper() {
  const store = books();
  if (!store.keeper) {
    store.keeper = { ...stranger(KEEPER.title, { f: 0, old: 1 }), tr: rollTraits() };
  }
  return store.keeper;
}
export const keeperPerson = keeper;

// What a pharaoh takes from the part they stayed with longest. Somebody who has stopped believing only doubts more.
export function readingChanges(key) {
  const found = passage(key);
  if (!found) {
    return;
  }
  const pull = [...found.pull];
  if (state.king.tr[2] === DOUBTING) {
    pull[2] = -pull[2] / 2;
  }
  pullKing(pull);
}

// Children lean towards the gods or away from them by what they see and are told.
export const pullChildFaith = (child, doubt) => pullPerson(child, [0, 0, doubt]);

// `parts` is what goes in it, from its beginning. One of its gaps, `empty`, was forgotten.
export function orderScroll(parts, empty) {
  state.king.scroll = { parts, empty, name: "" };
}

export const ownScroll = () => (state.king.scroll?.here ? state.king.scroll : null);

// The line about the scroll when a pharaoh is buried, or nothing.
export function scrollAtTheEnd() {
  const scroll = ownScroll();
  return !scroll
    ? null
    : scroll.name && scroll.name !== state.king.n
      ? OWN.atTheEndChild.replace("{child}", scroll.name)
      : OWN.atTheEnd;
}
