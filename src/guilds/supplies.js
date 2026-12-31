// What guilds are given: the large amount that starts one, and the smaller amount at each new year. A guild is given
// whatever there is. What is missing can be bought from strangers, for gold.
import { TRADES } from "./trades.js";
import { guildStore } from "./guilds.js";
import { copperHeld, takeCopper, takeWeapons, weapons } from "../rules/metals.js";
import { papyrus } from "../rules/papyrus.js";
import { state } from "../rules/state.js";

const KEPT = { papyrus: 1, grain: 8 }; // the palace scribes and the towns come first
const COSTS = {
  papyrus: 0.5,
  linen: 1,
  acacia: 0.8,
  stone: 0.4,
  wine: 0.8,
  copper: 1,
  weapons: 2,
  grain: 0.4,
  myrrh: 2,
  honey: 0.5,
  herbs: 0.3,
  gold: 1,
}; // gold for one, from strangers
const OWN = ["honey", "herbs", "myrrh"]; // kept with the guilds, and not in the palace

export const round = (number) => Math.round(number * 100) / 100;

export function inStore(thing) {
  const all =
    thing === "papyrus"
      ? papyrus().n
      : thing === "copper"
        ? copperHeld()
        : thing === "weapons"
          ? weapons().men
          : OWN.includes(thing)
            ? guildStore()[thing] || 0
            : state[thing] || 0;
  return Math.max(0, round(all - (KEPT[thing] || 0)));
}

export function take(thing, amount) {
  if (thing === "papyrus") {
    papyrus().n = round(papyrus().n - amount);
  } else if (thing === "copper") {
    takeCopper(amount);
  } else if (thing === "weapons") {
    takeWeapons(amount);
  } else if (OWN.includes(thing)) {
    guildStore()[thing] = round((guildStore()[thing] || 0) - amount);
  } else {
    state[thing] = round(state[thing] - amount);
  }
}

const isSoft = (trade, thing) => !!TRADES[trade].soft?.includes(thing);

// Where each thing would come from: the store, or what does in its place. Nothing is taken yet.
function planFor(trade, needs, left = {}) {
  const has = (thing) => (left[thing] ??= inStore(thing));
  return Object.entries(needs).map(([thing, amount]) => {
    const own = Math.min(amount, has(thing));
    left[thing] -= own;
    let missing = amount - own;
    const parts = own ? [[thing, own]] : [];
    for (const [other, each] of Object.entries(TRADES[trade].or?.[thing] || {})) {
      const used = Math.min(missing * each, has(other));
      if (used > 0.01) {
        left[other] -= used;
        missing -= used / each;
        parts.push([other, used]);
      }
    }
    return { thing, amount, missing: round(missing), soft: isSoft(trade, thing), parts };
  });
}

// What is missing to start one, as [[thing, amount]]. The master's gold is counted in.
export function missingToStart(trade, needs) {
  return planFor(trade, needs)
    .filter(({ missing, soft }) => missing > 0.01 && !soft)
    .map(({ thing, missing }) => [thing, missing]);
}

// What would be missing for each guild if they were given their supplies now, one after another.
export function missingInTurn(list) {
  const left = {};
  return list.map(({ trade, needs }) =>
    planFor(trade, needs, left)
      .filter(({ missing }) => missing > 0.01)
      .map(({ thing, missing, soft }) => [thing, missing, soft]),
  );
}

// Gives what there is. Returns how much of it that was, from 0 to 1, how much of the soft things, and what is missing.
// `given`, if there is one, counts up what was taken from the store.
export function give(trade, needs, given = {}) {
  const plan = planFor(trade, needs);
  for (const { parts } of plan) {
    parts.forEach(([thing, amount]) => {
      take(thing, amount);
      given[thing] = (given[thing] || 0) + amount;
    });
  }
  const share = (soft) => {
    const items = plan.filter((item) => item.soft === soft);
    return items.length
      ? items.reduce((sum, { missing, amount }) => sum + 1 - missing / amount, 0) / items.length
      : 1;
  };
  return {
    share: round(share(false)),
    soft: round(share(true)),
    missing: plan
      .filter((item) => item.missing > 0.01 && !item.soft)
      .map(({ thing, missing }) => [thing, missing]),
  };
}

// What strangers want for the things that are missing.
const worth = (missing) => missing.reduce((sum, [thing, amount]) => sum + COSTS[thing] * amount, 0);
export const goldFor = (missing) => Math.max(1, Math.ceil(worth(missing)));

// The gold that would buy whatever is missing to start one, or null if there isn't enough of it.
export function goldToStart(trade, needs) {
  const plan = planFor(trade, needs).filter(({ soft }) => !soft);
  const missing = plan.filter((item) => item.missing > 0.01).map((item) => [item.thing, item.missing]);
  if (!missing.length) {
    return 0;
  }
  const spent = plan
    .flatMap(({ parts }) => parts)
    .reduce((sum, [thing, n]) => sum + (thing === "gold" ? n : 0), 0);
  const gold = Math.max(0.5, Math.ceil(worth(missing) * 2) / 2); // a school needs so little that a whole one is too much
  return !missing.some(([thing]) => thing === "gold") && inStore("gold") >= spent + gold ? gold : null;
}
