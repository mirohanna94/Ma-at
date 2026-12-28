// One big order each season. Everyone else keeps ordinary work going by themselves, so nobody has to be placed.
import { crewText } from "./crews.js";
import { landYield } from "./farmland.js";
import { mineCost } from "./mine.js";
import { roomFor } from "./advisers.js";
import { state } from "./state.js";
import { FIELDS, forecastHarvest, workersAtHome, workResult } from "./work.js";
import { ADVICE_LINES } from "../text/advisers.js";
import { WORKPLACES } from "../text/places.js";

const WHERE = {
  stone: "quarry",
  build: "site",
  canals: "canals",
  army: "barracks",
  gold: "mine",
  rush: "mine",
};
const HUNDREDS = { gold: 2, rush: 6 };
const EVERY_ORDER = ["farm", "build", "stone", "canals", "army", "gold", "rush"];

// What goes on by itself while the fields are under water, in hundreds.
const ORDINARY_FLOOD = [
  ["canals", 2],
  ["ovens", 1],
  ["quarry", 1],
  ["barracks", 1],
];
const HANDS_ON_AN_ORDER = [8, 4, 4];
const SPARE_HANDS_GO_TO = ["ovens", "canals", "barracks", "quarry", "site"];

const ADVISERS_WANT = {
  vizier: ["stone", "farm", "farm"],
  priest: ["build", "farm", "farm"],
  general: ["army", "army", "army"],
  governor: ["canals", "farm", "farm"],
};

export function ordersNow() {
  return EVERY_ORDER.filter(
    (order) => !(order === "farm" && state.season === 0) && !(order === "build" && !state.site),
  );
}

// Where everybody works if this order is given.
export function planForOrder(order) {
  const plan = Object.fromEntries(Object.keys(state.at).map((place) => [place, 0]));
  let hands = workersAtHome();
  const send = (place, wanted) => {
    const room = (place === "mine" ? 6 : roomFor(place)) - plan[place];
    const going = Math.max(0, Math.min(hands, wanted, room));
    plan[place] += going;
    hands -= going;
  };
  const place = WHERE[order];
  if (place) {
    send(place, HUNDREDS[order] || HANDS_ON_AN_ORDER[state.season]);
  }
  if (state.season === 0) {
    ORDINARY_FLOOD.forEach(([where, wanted]) => send(where, wanted));
  } else {
    // The best land for this year's flood is planted first. Nobody needs the pharaoh to tell them that.
    const fields = [...FIELDS].sort((one, other) => landYield(other) - landYield(one));
    for (const field of fields) {
      send(field, state.season === 1 ? WORKPLACES[field].cap : Math.ceil(state.planted[field] || 0));
    }
  }
  for (const spare of SPARE_HANDS_GO_TO) {
    if (spare !== "site" || state.site) {
      send(spare, spare === "ovens" ? 2 : 9);
    }
  }
  plan.canals += hands;
  return plan;
}

export function giveOrder(order) {
  Object.assign(state.at, planForOrder(order));
  state.order = order;
  state.advice = null;
  state.plan0 = null;
}

export function orderFrom(adviser) {
  const wants = ADVISERS_WANT[adviser][state.season];
  const greedy = state.pers[adviser] && state.pers[adviser].greed > 0.6;
  const order = adviser === "vizier" && greedy ? "gold" : wants;
  return ordersNow().includes(order) ? order : state.season === 0 ? "stone" : "farm";
}

export function adviserSays(adviser) {
  const greedy = state.pers[adviser] && state.pers[adviser].greed > 0.6 ? 1 : 0;
  return ADVICE_LINES[adviser][greedy][state.season];
}

export function followOrderFrom(adviser) {
  giveOrder(orderFrom(adviser));
  state.advice = adviser;
  state.plan0 = { ...state.at };
}

// What an order would bring, worked out by trying it: { v, u, t } as in workResult, with the harvest for the fields.
export function orderResult(order) {
  const before = { ...state.at };
  Object.assign(state.at, planForOrder(order));
  const harvest = state.season === 2 ? forecastHarvest() : plantedHarvest();
  const place = WHERE[order];
  const result = place ? workResult(place) : null;
  const crew = place ? crewText(place) : "";
  const cost = place === "mine" ? mineCost(state.at.mine) : "";
  Object.assign(state.at, before);
  return { harvest, result, crew, cost };
}

function plantedHarvest() {
  return state.season === 1 ? FIELDS.reduce((sum, field) => sum + workResult(field).v, 0) : 0;
}
