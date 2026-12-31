// Who the pharaoh has sent somewhere, so that nobody else moves them. The people of a guild can also be lent to other work for
// a season, and then they go back to their own trade by themselves.
//
// It's kept in state.plan, as `yours`, `lent` and `growing`. See docs/STATE.md.
import { state } from "./state.js";

const A_YEAR = 3; // seasons that somebody is left at home if the pharaoh sent them there

export const planNow = () => (state.plan ??= { turn: -1, yours: {}, claims: {}, goal: null, kept: 0 });
export const placedByPharaoh = (id) => state.plan?.yours[id] !== undefined;
// Whether they're to be left where they are.
export function isYours({ id, place }) {
  const since = state.plan?.yours[id];
  return since !== undefined && (!!place || state.turn - since < A_YEAR);
}

// The pharaoh sends somebody somewhere, so the vizier leaves them there, and what was written about that work isn't true any more.
export function pharaohSent(id, from, to) {
  const { yours, claims, lent, growing } = planNow();
  yours[id] = state.turn;
  delete claims[from];
  delete claims[to];
  delete lent?.[id];
  delete growing?.[id];
}

// Only for this season. Called once they've been sent there.
export function lendForNow({ id }) {
  const plan = planNow();
  plan.yours[id] = state.turn;
  (plan.lent ??= {})[id] = state.turn;
}

// They're at home because there wasn't enough grain, until there is.
export function keepHomeForNow({ id }) {
  const plan = planNow();
  delete plan.lent?.[id];
  plan.yours[id] = state.turn;
  (plan.growing ??= {})[id] = 1;
}
export const isGrowingGrain = ({ id }) => !!state.plan?.growing?.[id];
export function backFromTheFields({ id }) {
  delete state.plan.growing[id];
  delete state.plan.yours[id];
}

// The season that they were lent for is over. Gives back who they were, by number.
export function loansEnd() {
  const { yours, lent = {} } = state.plan ?? {};
  const over = Object.keys(lent).filter((id) => lent[id] < state.turn);
  for (const id of over) {
    delete lent[id];
    delete yours[id];
  }
  return over.map(Number);
}
