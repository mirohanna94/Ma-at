// The quarters of the guilds, as they stand in Memphis (src/districts/), and what people there love about Ptah.
import { cityBelief } from "../../src/gods/belief-store.js";
import { guildStore, makeGuildOf } from "../../src/guilds/guilds.js";
import { TRADE_IDS } from "../../src/guilds/trades.js";
import { cityPlans } from "../../src/map/growing-cities.js";
import { cityCrews } from "../../src/rules/city-crews.js";
import { day } from "../../src/art/daylight.js";
import { landMemory } from "../../src/rules/land.js";
import { MEMPHIS } from "../../src/rules/masons.js";
import { state } from "../../src/rules/state.js";
import { GOD_FACETS } from "../../src/text/god-facets.js";

const SIZE = 0.45;

// Gives Memphis these guilds: the first has the quarter at the harbour, and the second the one behind the market.
export function memphisWith(trades, { how = "thriving", done, size = SIZE } = {}) {
  landMemory().cities[MEMPHIS].built = size;
  day.at = 0.12; // in the morning, so that it stays light
  guildStore().list = guildStore().list.filter(({ city }) => city !== MEMPHIS);
  const crews = cityCrews().filter(({ city }) => city === MEMPHIS);
  trades.forEach((trade, i) => {
    if (!crews[i]) {
      crews[i] = { ...crews[0], id: 900 + i, guild: undefined };
      cityCrews().push(crews[i]);
    }
    const guild = makeGuildOf(crews[i], trade);
    Object.assign(guild, { how, ...(done && { work: { reign: state.reign, turn: state.turn } }) });
  });
}
export const inMemphis = (u, v) => () => {
  const { x, z } = cityPlans[MEMPHIS].toMap(u, v);
  return [x, z];
};
const [south] = cityPlans[MEMPHIS].yards;
const FROM = { d: 5.6, el: 0.62, az: 0.25 };

const loves = (id) => () => {
  memphisWith(["builders"]);
  cityBelief(MEMPHIS).side = GOD_FACETS.ptah.sides.findIndex((side) => side.id === id);
};

export const DISTRICT_THINGS = [
  {
    id: "districts",
    group: "cities",
    name: "The guilds' quarters",
    forms: TRADE_IDS.map((trade) => ({
      name: trade,
      set: () => memphisWith([trade]),
      at: inMemphis(south.u, south.v + 0.6),
      ...FROM,
    })),
  },
  {
    id: "district-forms",
    group: "cities",
    name: "A quarter that grows and empties",
    forms: [
      ["Nobody", []],
      ["School", ["weavers"], { how: "learning" }],
      ["Thriving", ["builders", "weavers"]],
      ["Struggling", ["builders", "weavers"], { how: "struggling" }],
      ["Dying", ["builders", "weavers"], { how: "fading" }],
      ["What you asked for", ["builders", "weavers"], { done: true }],
    ].map(([name, trades, more]) => ({
      name,
      set: () => memphisWith(trades, more),
      ...(trades.length > 1
        ? { at: inMemphis(-1.4, 6), d: 13, el: 0.66, az: 0.1 }
        : { at: inMemphis(south.u, south.v + 0.6), ...FROM }),
    })),
  },
  {
    id: "love-of-ptah",
    group: "cities",
    name: "What Memphis loves about Ptah",
    forms: GOD_FACETS.ptah.sides.map(({ id }) => ({
      name: id,
      set: loves(id),
      at: inMemphis(-2.3, 2.6),
      d: 4,
      el: 0.5,
      az: 0.15,
    })),
  },
];
