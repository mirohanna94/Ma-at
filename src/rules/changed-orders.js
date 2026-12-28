// The orders for the workers. Once they are given they are carved in stone. The pharaoh can still change them, and nobody
// minds once, but people stop trusting somebody who keeps doing it.
import { note } from "./chronicle.js";
import { doDeed } from "./feelings.js";
import { state } from "./state.js";

const FADES = 0.5; // how much of a change is forgotten in a season without another one
const WORST = 3;

// Missing in games saved before this existed.
function orders() {
  if (!state.orders) {
    state.orders = { doubt: 0 };
  }
  return state.orders;
}

const siteNow = () => (state.site ? state.site.type + state.site.at : "");

export const changingOrders = () => !!state.orders?.before;
export const ordersGiven = () => state.put === state.turn && !changingOrders();

// How badly the next change will be taken: 0 when nobody minds, 3 at worst.
export function patienceLost() {
  return Math.min(WORST, Math.floor(orders().doubt));
}

// A building begun since the orders were given is a good reason to change them, and so is news from a place of work.
export const goodReason = () =>
  orders().news === state.turn ||
  (!!state.site && orders().site !== undefined && orders().site !== siteNow());

// Something has happened there, so for this season nobody will call it wavering. It excuses one change.
export const newsArrived = () => (orders().news = state.turn);

export function startChanging() {
  orders().before = {
    at: { ...state.at },
    crews: Object.fromEntries((state.cityCrews || []).map((crew) => [crew.id, crew.place])),
    called: state.called || 0,
    advice: state.advice,
    plan0: state.plan0,
  };
}

// The pharaoh looks at the orders again and lets them stand.
export function letOrdersStand() {
  if (!changingOrders()) {
    return;
  }
  const { at, crews, called, advice, plan0 } = state.orders.before;
  Object.assign(state, { at, called, advice, plan0 });
  for (const crew of state.cityCrews || []) {
    crew.place = crews?.[crew.id] ?? null;
  }
  delete state.orders.before;
}

function isDifferent(before) {
  return (
    before.called !== (state.called || 0) ||
    (state.cityCrews || []).some((crew) => crew.place !== (before.crews?.[crew.id] ?? null)) ||
    Object.keys(state.at).some((place) => state.at[place] !== (before.at[place] || 0))
  );
}

function takenBack() {
  const lost = patienceLost();
  orders().doubt = Math.min(WORST + 1, orders().doubt + 1);
  orders().changed = state.turn;
  if (!lost) {
    return;
  }
  const to = { priests: -3 * lost, army: -3 * lost, gov: -3 * lost, family: -lost, folk: -1.5 * lost };
  state.cities.forEach((city, index) => {
    to["city" + index] = -lost;
  });
  // Those who like things done as they always were mind it most.
  doDeed("You kept changing your orders", { old: -0.5 * lost }, { to, why: "wavering" });
  note("You changed your orders again, and the workers were walked back the way they had come.");
}

export function giveOrders() {
  const { before } = orders();
  if (before && isDifferent(before) && !goodReason()) {
    takenBack();
  }
  delete state.orders.before;
  delete state.orders.news;
  state.orders.site = siteNow();
  state.put = state.turn;
}

export function ordersPassSeason() {
  if (orders().changed !== state.turn) {
    orders().doubt = Math.max(0, orders().doubt - FADES);
  }
}

// Nobody holds it against the next pharaoh.
export function forgetChangedOrders() {
  state.orders = null;
}
