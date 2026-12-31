// Which carved figure stands for each place on the wall of the court. Somebody new gets the next figure, so the wall
// looks different after somebody dies or is sent away. The pictures are listed in src/text/court-wall.js.
import { FIGURES_FOR } from "../text/court-wall.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";

function holderOf(place) {
  if (place === "queen") {
    return state.consort;
  }
  return place === "doctor" && state.doc ? state.doc.n : nameOfPost(place);
}

// The number of the figure, from 1. It moves on the first time that somebody else is found in the place.
export function figureNumber(place) {
  const count = FIGURES_FOR[place];
  if (!count) {
    return 1;
  }
  const holder = holderOf(place);
  state.figures ||= {}; // missing in older saves
  const last = state.figures[place];
  if (last?.n !== holder) {
    state.figures[place] = { n: holder, k: last ? (last.k % count) + 1 : 1 };
  }
  return state.figures[place].k;
}

// The name of its picture. The first figure of a place has no number, because it was once the only one.
export function figureFor(place) {
  if (place === "medjay") {
    // He has no figure of his own yet, so he borrows one of the commander's that isn't on the wall.
    return "general" + ((figureNumber("general") % FIGURES_FOR.general) + 1).toString().replace(/^1$/, "");
  }
  const name = place === "queen" && state.king.f ? "husband" : place;
  const number = figureNumber(place);
  return number > 1 ? name + number : name;
}

// Everybody's picture on the wall today.
export const figuresNow = () => Object.keys(FIGURES_FOR).map(figureFor);
