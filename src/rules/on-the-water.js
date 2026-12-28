// Who in the family speaks while the barge sails home, and what about. It changes nothing in the game.
import { hatesKing } from "./cities.js";
import { loyaltyShown } from "./feelings.js";
import { wifeIsAmbitious } from "./legacy.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";
import {
  AMBITIOUS_PARTNER_SAYS,
  COLD_CHILD_SAYS,
  COLD_PARTNER_SAYS,
  OLDER_CHILD_SAYS,
  PARTNER_SAYS,
  YOUNG_CHILD_SAYS,
} from "../text/on-the-water.js";

const OLD_ENOUGH_TO_TALK = 4;
const OLDER = 10;
const COLD_CHILD = 32;
const COLD_PARTNER = 35;
const HUNGRY = 42;

// What there is to talk about on one stretch of the river. `cityX`, `sphinxX` and `newHousesX` say where things are now.
export function viewFrom(fromX, toX, { cityX, sphinxX, newHousesX }) {
  const passes = (x) => x >= Math.min(fromX, toX) && x <= Math.max(fromX, toX);
  const passed = state.cities
    .map((city, index) => ({ city, index }))
    .filter(({ index }) => passes(cityX[index]));
  const nameOf = (test) => {
    const found = passed.find(({ city }) => test(city));
    return found && CITIES[found.index].n;
  };
  const living = passed.filter(
    ({ city }) => !city.dead && !city.held && city.stage !== 2 && !hatesKing(city),
  );
  return {
    season: state.season,
    welcoming: living.length > 0,
    hungry: living.some(({ city }) => city.folk < HUNGRY),
    hostile: nameOf((city) => !city.dead && !city.held && hatesKing(city)),
    ruined: nameOf((city) => city.dead),
    sphinx: passes(sphinxX),
    newHouses: newHousesX.some(passes),
  };
}

// The child who came along, if the game knows who did. Otherwise the children at home take turns.
function childOnBoard(turn) {
  const children = state.kids.filter((child) => child.at === "home" && child.age >= OLD_ENOUGH_TO_TALK);
  return "aboard" in state
    ? children.find((child) => child.id === state.aboard)
    : children[turn % Math.max(1, children.length)];
}

function choose(lines, trip, who, turn) {
  const fitting = lines.filter((line) => !line.when || line.when(trip, who));
  // An empty dock or a ruin is hard to sail past without a word.
  const named = fitting.filter((line) => line.text.includes("{"));
  const pool = named.length && turn % 2 ? named : fitting;
  const line = pool[(turn * 5 + state.reign * 3) % pool.length];
  return (
    line && {
      mood: line.mood || "calm",
      text: line.text.replace("{hostile}", trip.hostile).replace("{ruined}", trip.ruined),
    }
  );
}

function childSays(child, trip, turn) {
  const cold = child.love < COLD_CHILD;
  const lines = cold ? COLD_CHILD_SAYS : child.age < OLDER ? YOUNG_CHILD_SAYS : OLDER_CHILD_SAYS;
  const said = choose(lines, trip, child, turn);
  return said && { who: "kid" + state.kids.indexOf(child), ...said };
}

function partnerSays(trip, turn) {
  const cold = loyaltyShown("family") < COLD_PARTNER;
  const lines = cold
    ? COLD_PARTNER_SAYS
    : wifeIsAmbitious()
      ? [...AMBITIOUS_PARTNER_SAYS, ...PARTNER_SAYS]
      : PARTNER_SAYS;
  const said = choose(lines, trip, null, turn);
  return said && { who: "queen", ...said, mood: !cold && said.mood === "calm" ? "pleased" : said.mood };
}

// One remark for each stretch of the trip. The child and the partner take turns, and so does who begins.
export function remarksOnTheWay(views) {
  const { turn } = state;
  const child = childOnBoard(turn);
  return views
    .map((trip, index) =>
      child && (turn + index) % 2 === 0
        ? childSays(child, trip, turn + index)
        : partnerSays(trip, turn + index),
    )
    .filter((remark, index, all) => remark && all.findIndex((other) => other?.who === remark.who) === index);
}
