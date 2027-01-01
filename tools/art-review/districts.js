// The quarters of the guilds, as they stand in Memphis (src/districts/), and what people there love about Ptah.
import { cityBelief } from "../../src/gods/belief-store.js";
import { guildStore, makeGuildOf } from "../../src/guilds/guilds.js";
import { TRADE_IDS } from "../../src/guilds/trades.js";
import { cityPlans } from "../../src/map/growing-cities.js";
import { cityCrews } from "../../src/rules/city-crews.js";
import { day } from "../../src/art/daylight.js";
import { landMemory } from "../../src/rules/land.js";
import { CITY_SPOTS, riverZ } from "../../src/map/geography.js";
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

/** Close views of the town, only to look at while working on it. */
export const MEMPHIS_VIEWS = {
  id: "memphis-views",
  group: "cities",
  name: "Memphis from close by",
  forms: [
    ["Landing", -0.4, 0.2, 5.5, 0.36, 0.35],
    ["Square", -2.6, 1.6, 4.6, 0.5, -0.2],
    ["Streets", -5.6, 1.4, 4.4, 0.5, 0.3],
    ["Market", -7, 4, 4.6, 0.55, -0.2],
    ["From the river", -0.5, 3, 15, 0.175, 0.42],
    ["Temple", -1.1, 4.4, 5.6, 0.36, 0.3],
  ].map(([name, u, v, d, el, az]) => ({
    name,
    set: () => memphisWith(["builders", "weavers"]),
    at: inMemphis(u, v),
    ...{ d, el, az },
  })),
};

// Any of the other seven, grown as far as most of them get, with guilds in both quarters.
const OTHERS = ["bub", "her", "hrm", "sai", "abd", "edf", "ele"];
function grownWith(index, trades) {
  landMemory().cities[index].built = SIZE;
  day.at = 0.12;
  guildStore().list = guildStore().list.filter(({ city }) => city !== index);
  trades.forEach((trade, i) => {
    const crew = { ...cityCrews()[0], id: 950 + index * 4 + i, city: index, guild: undefined };
    cityCrews().push(crew);
    Object.assign(makeGuildOf(crew, trade), { how: "thriving" });
  });
}
/** Each of the other seven twice: the whole town, and from the landing. */
export const OTHER_CITY_VIEWS = {
  id: "other-cities",
  group: "cities",
  name: "The other seven from close by",
  forms: OTHERS.flatMap((id) => {
    const index = CITY_SPOTS.findIndex((one) => one.id === id);
    const { facing } = cityPlans[index];
    return [
      ["the town", 0, 3.2, 11.5, 0.5, 0.15],
      ["the landing", 0.3, 1.6, 6, 0.44, 0.25],
    ].map(([name, u, v, d, el, side]) => ({
      name: `${id}, ${name}`,
      set: () => grownWith(index, ["weavers", "smiths"]),
      at() {
        const { x, z } = cityPlans[index].toMap(u, v);
        return [x, z];
      },
      ...{ d, el, az: facing + side },
    }));
  }),
};

/** The temples that look like their gods. */
export const TEMPLES_BY_GOD = {
  id: "temples-by-god",
  group: "cities",
  name: "Temples by the kind of god",
  forms: [
    ["Thoth, from the landing", "hrm", 0.2, 4, 6.4, 0.34, 0.26],
    ["Thoth, close by", "hrm", 0.1, 5.6, 3.5, 0.36, 0.1],
    ["Bastet, from the landing", "bub", 0.2, 4, 6.4, 0.34, 0.26],
    ["Bastet, close by", "bub", 0.1, 5.6, 3.5, 0.36, 0.1],
    ["Horus, from the landing", "edf", 0.2, 4, 6.4, 0.34, 0.26],
    ["Horus, close by", "edf", 0.1, 5.6, 3.5, 0.36, 0.1],
  ].map(([name, city, u, v, d, el, side]) => {
    const index = CITY_SPOTS.findIndex(({ id }) => id === city);
    return {
      name,
      set: () =>
        grownWith(
          index,
          ["papyrus", "scribes"].filter((trade) => TRADE_IDS.includes(trade)),
        ),
      at() {
        const { x, z } = cityPlans[index].toMap(u, v);
        return [x, z];
      },
      ...{ d, el, az: cityPlans[index].facing + side },
    };
  }),
};

// ---- The clip that shows Memphis: arriving, a hall that is going up, and a quarter at work ----

const ease = (share) => share * share * (3 - 2 * share);
// Goes past these views one after another: [seconds, u, v, d, el, az].
function flight(stops) {
  const clock = { at: 0 };
  return {
    clock,
    view() {
      const now = clock.at;
      clock.at += clock.step ?? 0;
      const next = Math.max(
        1,
        stops.findIndex(([when]) => when > now),
      );
      const [from, to] = [stops[next - 1], stops[next]];
      const share = ease(Math.min(1, Math.max(0, (now - from[0]) / (to[0] - from[0]))));
      const [, u, v, d, el, az] = from.map((value, i) => value + (to[i] - value) * share);
      const [x, z] = inMemphis(u, v)();
      return { x, z: z - riverZ(x) * 0.6, d, el, az };
    },
  };
}
const RATE = 24;
const shot = (name, seconds, stops, more) => {
  const { clock, view } = flight(stops);
  return {
    name,
    seconds,
    rate: RATE,
    view,
    ...more,
    last: () => Object.assign(clock, { at: 0, step: 1 / RATE }),
  };
};
export const MEMPHIS_CLIP = {
  id: "memphis-clip",
  group: "cities",
  name: "Memphis, to walk into",
  forms: [
    shot(
      "Arriving",
      11,
      [
        [0, 1.2, 2.8, 16, 0.17, 0.5],
        [4.5, -0.5, 3, 14, 0.19, 0.34],
        [7.5, -0.6, 4.4, 12.5, 0.6, 0.12],
        [11, -1.6, 1.6, 5.4, 0.46, 0.05],
        [99, -1.6, 1.6, 5.4, 0.46, 0.05],
      ],
      { set: () => memphisWith(["weavers", "smiths"]) },
    ),
    shot(
      "A hall goes up",
      8,
      [
        [0, 2.86, 2.4, 3.6, 0.62, 0.35],
        [8, 2.86, 2.3, 3, 0.56, 0.1],
        [99, 2.86, 2.3, 3, 0.56, 0.1],
      ],
      { wait: 45, set: () => memphisWith([]), then: () => memphisWith(["builders"]) },
    ),
    shot(
      "The smiths",
      7,
      [
        [0, 2.86, 2.4, 4.4, 0.6, 0.3],
        [7, 2.86, 2.3, 2.8, 0.52, 0],
        [99, 2.86, 2.3, 2.8, 0.52, 0],
      ],
      { set: () => memphisWith(["smiths", "weavers"]) },
    ),
  ],
};
